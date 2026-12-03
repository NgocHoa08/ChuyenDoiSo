import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppointmentStatus, DossierStatus, FieldReportStatus, OfficialRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload, OfficialRolesGuard, Roles } from '../../common/auth.guard';
import { StorageAdapter } from '../../adapters/storage.adapter';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantHelper: TenantHelper,
    private readonly storage: StorageAdapter,
  ) {}

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(
    OfficialRole.WARD_ADMIN,
    OfficialRole.LEADER,
    OfficialRole.ONE_STOP_OFFICER,
    OfficialRole.SPECIALIST,
    OfficialRole.AREA_OFFICER,
  )
  @Get('dashboard')
  async dashboard(@Req() req: { user: JwtPayload }) {
    const tenantId = req.user.tenantId;
    const todayStr = new Date().toISOString().slice(0, 10);

    const [dossiers, appointmentsToday, reports, ratings] = await Promise.all([
      this.prisma.dossier.findMany({ where: { tenantId }, select: { status: true, isOverdue: true } }),
      this.prisma.appointment.count({
        where: { tenantId, slotDate: todayStr, status: { in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CHECKED_IN] } },
      }),
      this.prisma.fieldReport.findMany({ where: { tenantId }, select: { status: true, category: true } }),
      this.prisma.satisfactionRating.findMany({ where: { tenantId }, select: { score: true } }),
    ]);

    const totalDossiers = dossiers.length;
    const overdueDossiers = dossiers.filter((d) => d.isOverdue).length;
    const onTimeRate = totalDossiers > 0 ? Math.round(((totalDossiers - overdueDossiers) / totalDossiers) * 100) : 100;

    const dossiersByStatus: Record<string, number> = {};
    for (const d of dossiers) {
      dossiersByStatus[d.status] = (dossiersByStatus[d.status] || 0) + 1;
    }

    const reportsByCategory: Record<string, number> = {};
    for (const r of reports) {
      reportsByCategory[r.category] = (reportsByCategory[r.category] || 0) + 1;
    }

    const totalRatings = ratings.length;
    const averageSatisfaction =
      totalRatings > 0 ? Number((ratings.reduce((sum, r) => sum + r.score, 0) / totalRatings).toFixed(1)) : 5.0;

    return {
      totalDossiers,
      onTimeRate,
      onlineSubmissionRate: 100,
      overdueDossiers,
      pendingAppointmentsToday: appointmentsToday,
      totalFieldReports: reports.length,
      resolvedFieldReports: reports.filter((r) => r.status === FieldReportStatus.RESOLVED).length,
      averageSatisfaction,
      totalRatings,
      dossiersByStatus,
      reportsByCategory,
    };
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER, OfficialRole.ONE_STOP_OFFICER)
  @Get('officials')
  async listOfficials(@Req() req: { user: JwtPayload }) {
    const list = await this.prisma.officialUser.findMany({
      where: { tenantId: req.user.tenantId },
      orderBy: { createdAt: 'asc' },
    });
    return list.map((o) => ({
      id: o.id,
      username: o.username,
      fullName: o.fullName,
      role: o.role,
      department: o.department,
      neighborhoodIds: o.neighborhoodIds,
      isActive: o.isActive,
    }));
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN)
  @Post('officials')
  async createOfficial(
    @Req() req: { user: JwtPayload },
    @Body()
    body: {
      username: string;
      password: string;
      fullName: string;
      role: OfficialRole;
      department?: string;
      neighborhoodIds?: string[];
    },
  ) {
    const passwordHash = await bcrypt.hash(body.password || '123456', 10);
    const created = await this.prisma.officialUser.create({
      data: {
        tenantId: req.user.tenantId,
        username: body.username,
        passwordHash,
        fullName: body.fullName,
        role: body.role,
        department: body.department ?? null,
        neighborhoodIds: body.neighborhoodIds ?? [],
      },
    });
    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'CREATE_OFFICIAL',
      entityType: 'OfficialUser',
      entityId: created.id,
      detail: { username: created.username, role: created.role },
    });
    return {
      id: created.id,
      username: created.username,
      fullName: created.fullName,
      role: created.role,
      department: created.department,
      neighborhoodIds: created.neighborhoodIds,
      isActive: created.isActive,
    };
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER)
  @Get('audit-logs')
  async listAuditLogs(@Req() req: { user: JwtPayload }) {
    return this.prisma.auditLog.findMany({
      where: { tenantId: req.user.tenantId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER)
  @Get('notification-logs')
  async listNotificationLogs(@Req() req: { user: JwtPayload }) {
    return this.prisma.notificationLog.findMany({
      where: { tenantId: req.user.tenantId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post('uploads')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  async uploadMedia(@UploadedFile() file: Express.Multer.File) {
    return this.storage.uploadFile(file.buffer, file.originalname, file.mimetype, 'media');
  }
}
