import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DossierStatus, OfficialRole, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload, OfficialRolesGuard, Roles } from '../../common/auth.guard';
import { VietQrAdapter } from '../../adapters/vietqr.adapter';
import { ZaloNotificationAdapter } from '../../adapters/zalo-notification.adapter';

function addWorkingDays(start: Date, workingDays: number): Date {
  const result = new Date(start);
  let added = 0;
  while (added < workingDays) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return result;
}

@Controller('dossiers')
export class DossiersController {
  private readonly logger = new Logger(DossiersController.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantHelper: TenantHelper,
    private readonly vietQr: VietQrAdapter,
    private readonly zaloNotify: ZaloNotificationAdapter,
  ) {}

  private serializeDossier(d: any) {
    return {
      id: d.id,
      dossierCode: d.dossierCode,
      procedureId: d.procedureId,
      procedureName: d.procedure?.name ?? '',
      procedureCode: d.procedure?.code ?? '',
      citizenName: d.citizen?.fullName ?? '',
      citizenPhone: d.citizen?.phone ?? null,
      status: d.status,
      paymentStatus: d.payment?.status ?? (d.procedure?.feeAmount > 0 ? PaymentStatus.UNPAID : PaymentStatus.WAIVED),
      feeAmount: d.payment?.amount ?? d.procedure?.feeAmount ?? 0,
      vietQrUrl: d.payment?.vietQrUrl ?? null,
      submittedAt: d.submittedAt,
      dueAt: d.dueAt,
      isOverdue: d.isOverdue,
      formData: d.formDataJson ?? {},
      attachmentUrls: d.attachmentUrls ?? [],
      resultPdfUrl: d.result?.resultPdfUrl ?? null,
      resultNote: d.result?.resultNote ?? null,
      ratingScore: d.rating?.score ?? null,
      assignedOfficialName: d.assignedOfficial?.fullName ?? null,
      history: (d.history ?? []).map((h: any) => ({
        id: h.id,
        status: h.status,
        note: h.note,
        actorName: h.actorName,
        createdAt: h.createdAt,
      })),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async submitDossier(
    @Req() req: { user: JwtPayload },
    @Body()
    body: {
      procedureId: string;
      formData: Record<string, unknown>;
      attachmentUrls?: string[];
    },
  ) {
    const procedure = await this.prisma.procedure.findUniqueOrThrow({ where: { id: body.procedureId } });
    const count = await this.prisma.dossier.count({ where: { tenantId: req.user.tenantId } });
    const dossierCode = `HS-XP-${new Date().getFullYear()}${String(count + 1).padStart(4, '0')}`;
    const dueAt = addWorkingDays(new Date(), procedure.slaWorkingDays);

    const vietQrUrl =
      procedure.feeAmount > 0
        ? this.vietQr.generateQrUrl({ amount: procedure.feeAmount, addInfo: `PHI ${dossierCode}` })
        : null;

    const created = await this.prisma.dossier.create({
      data: {
        tenantId: req.user.tenantId,
        dossierCode,
        procedureId: procedure.id,
        citizenId: req.user.sub,
        status: DossierStatus.SUBMITTED,
        formDataJson: (body.formData ?? {}) as object,
        attachmentUrls: body.attachmentUrls ?? [],
        dueAt,
        payment: {
          create: {
            amount: procedure.feeAmount,
            status: procedure.feeAmount > 0 ? PaymentStatus.UNPAID : PaymentStatus.WAIVED,
            vietQrUrl,
          },
        },
        history: {
          create: {
            status: DossierStatus.SUBMITTED,
            note: 'Công dân nộp hồ sơ trực tuyến qua Zalo Mini App',
            actorName: req.user.fullName,
          },
        },
      },
      include: { procedure: true, citizen: true, payment: true, result: true, rating: true, assignedOfficial: true, history: true },
    });

    await this.zaloNotify.sendZnsOrOaMessage({
      tenantId: req.user.tenantId,
      recipientRef: created.citizen.phone || created.citizen.zaloUserId,
      templateCode: 'DOSSIER_SUBMITTED',
      payload: { dossierCode, procedureName: procedure.name },
    });

    return this.serializeDossier(created);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async myDossiers(@Req() req: { user: JwtPayload }) {
    const list = await this.prisma.dossier.findMany({
      where: { tenantId: req.user.tenantId, citizenId: req.user.sub },
      include: { procedure: true, citizen: true, payment: true, result: true, rating: true, assignedOfficial: true, history: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((d) => this.serializeDossier(d));
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/rate')
  async rateDossier(
    @Req() req: { user: JwtPayload },
    @Param('id') id: string,
    @Body() body: { score: number; comment?: string },
  ) {
    if (body.score < 1 || body.score > 5) {
      throw new BadRequestException('Điểm đánh giá phải từ 1 đến 5 sao');
    }
    const dossier = await this.prisma.dossier.findUniqueOrThrow({ where: { id } });
    if (dossier.citizenId !== req.user.sub) {
      throw new BadRequestException('Bạn chỉ có thể đánh giá hồ sơ của chính mình');
    }
    return this.prisma.satisfactionRating.upsert({
      where: { dossierId: id },
      update: { score: body.score, comment: body.comment ?? null },
      create: {
        tenantId: req.user.tenantId,
        dossierId: id,
        citizenId: req.user.sub,
        score: body.score,
        comment: body.comment ?? null,
      },
    });
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER, OfficialRole.ONE_STOP_OFFICER, OfficialRole.SPECIALIST)
  @Get()
  async listForPortal(
    @Req() req: { user: JwtPayload },
    @Query('status') status?: DossierStatus,
  ) {
    const list = await this.prisma.dossier.findMany({
      where: {
        tenantId: req.user.tenantId,
        ...(status ? { status } : {}),
        ...(req.user.role === OfficialRole.SPECIALIST ? { assignedOfficialId: req.user.sub } : {}),
      },
      include: { procedure: true, citizen: true, payment: true, result: true, rating: true, assignedOfficial: true, history: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((d) => this.serializeDossier(d));
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.ONE_STOP_OFFICER, OfficialRole.SPECIALIST)
  @Patch(':id/status')
  async updateStatus(
    @Req() req: { user: JwtPayload },
    @Param('id') id: string,
    @Body() body: { status: DossierStatus; note: string; assignedOfficialId?: string },
  ) {
    const updated = await this.prisma.dossier.update({
      where: { id },
      data: {
        status: body.status,
        ...(body.assignedOfficialId !== undefined ? { assignedOfficialId: body.assignedOfficialId || null } : {}),
        ...(body.status === DossierStatus.COMPLETED ? { completedAt: new Date() } : {}),
        history: {
          create: {
            status: body.status,
            note: body.note || `Cập nhật trạng thái sang ${body.status}`,
            actorName: req.user.fullName,
          },
        },
      },
      include: { procedure: true, citizen: true, payment: true, result: true, rating: true, assignedOfficial: true, history: { orderBy: { createdAt: 'desc' } } },
    });

    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'UPDATE_DOSSIER_STATUS',
      entityType: 'Dossier',
      entityId: id,
      detail: { status: body.status, note: body.note },
    });

    await this.zaloNotify.sendZnsOrOaMessage({
      tenantId: req.user.tenantId,
      recipientRef: updated.citizen.phone || updated.citizen.zaloUserId,
      templateCode: 'DOSSIER_STATUS_UPDATED',
      payload: { dossierCode: updated.dossierCode, status: body.status, note: body.note },
    });

    return this.serializeDossier(updated);
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.ONE_STOP_OFFICER)
  @Patch(':id/confirm-payment')
  async confirmPayment(
    @Req() req: { user: JwtPayload },
    @Param('id') id: string,
    @Body() body: { transactionNo?: string },
  ) {
    await this.prisma.dossierPayment.update({
      where: { dossierId: id },
      data: {
        status: PaymentStatus.PAID,
        transactionNo: body.transactionNo || `VQR-${Date.now()}`,
        paidAt: new Date(),
      },
    });

    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'CONFIRM_DOSSIER_PAYMENT',
      entityType: 'Dossier',
      entityId: id,
    });

    return { ok: true };
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.ONE_STOP_OFFICER, OfficialRole.SPECIALIST)
  @Post(':id/issue-result')
  async issueResult(
    @Req() req: { user: JwtPayload },
    @Param('id') id: string,
    @Body() body: { resultPdfUrl: string; resultNote?: string },
  ) {
    const updated = await this.prisma.dossier.update({
      where: { id },
      data: {
        status: DossierStatus.COMPLETED,
        completedAt: new Date(),
        result: {
          upsert: {
            update: {
              resultPdfUrl: body.resultPdfUrl,
              resultNote: body.resultNote ?? null,
              issuedByName: req.user.fullName,
            },
            create: {
              resultPdfUrl: body.resultPdfUrl,
              resultNote: body.resultNote ?? null,
              issuedByName: req.user.fullName,
            },
          },
        },
        history: {
          create: {
            status: DossierStatus.COMPLETED,
            note: body.resultNote || 'Đã phát hành kết quả điện tử vào Ví kết quả công dân',
            actorName: req.user.fullName,
          },
        },
      },
      include: { procedure: true, citizen: true, payment: true, result: true, rating: true, assignedOfficial: true, history: { orderBy: { createdAt: 'desc' } } },
    });

    await this.zaloNotify.sendZnsOrOaMessage({
      tenantId: req.user.tenantId,
      recipientRef: updated.citizen.phone || updated.citizen.zaloUserId,
      templateCode: 'DOSSIER_RESULT_READY',
      payload: { dossierCode: updated.dossierCode, resultPdfUrl: body.resultPdfUrl },
    });

    return this.serializeDossier(updated);
  }

  // SLA background check every 30 minutes (no Redis required)
  @Cron(CronExpression.EVERY_30_MINUTES)
  async checkOverdueDossiers() {
    const result = await this.prisma.dossier.updateMany({
      where: {
        status: { notIn: [DossierStatus.COMPLETED, DossierStatus.REJECTED, DossierStatus.DRAFT] },
        dueAt: { lt: new Date() },
        isOverdue: false,
      },
      data: { isOverdue: true },
    });
    if (result.count > 0) {
      this.logger.warn(`Marked ${result.count} dossiers as SLA overdue`);
    }
  }
}
