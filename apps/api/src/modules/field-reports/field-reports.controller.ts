import { Body, Controller, Get, Headers, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { FieldReportCategory, FieldReportStatus, OfficialRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload, OfficialRolesGuard, Roles } from '../../common/auth.guard';
import { ZaloNotificationAdapter } from '../../adapters/zalo-notification.adapter';

@Controller('field-reports')
export class FieldReportsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantHelper: TenantHelper,
    private readonly zaloNotify: ZaloNotificationAdapter,
  ) {}

  private serialize(r: any, isPublicView = false) {
    return {
      id: r.id,
      reportCode: r.reportCode,
      title: r.title,
      description: r.description,
      category: r.category,
      status: r.status,
      neighborhoodId: r.neighborhoodId ?? null,
      neighborhoodName: r.neighborhood?.displayName ?? null,
      addressText: r.addressText ?? null,
      lat: r.lat ?? null,
      lng: r.lng ?? null,
      mediaUrls: r.mediaUrls ?? [],
      isAnonymousToPublic: r.isAnonymousToPublic,
      isPublicApproved: r.isPublicApproved,
      reporterDisplayName:
        isPublicView && r.isAnonymousToPublic ? 'Công dân ẩn danh' : r.citizen?.fullName ?? 'Công dân',
      responseNote: r.responseNote ?? null,
      responseMediaUrls: r.responseMediaUrls ?? [],
      assignedOfficialName: r.assignedOfficial?.fullName ?? null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  }

  // Public community feed (moderated & anonymized)
  @Get('public')
  async publicCommunityFeed(
    @Headers('x-tenant-slug') tenantSlug?: string,
    @Query('category') category?: FieldReportCategory,
    @Query('neighborhoodId') neighborhoodId?: string,
  ) {
    const tenant = await this.tenantHelper.resolveTenant(tenantSlug);
    const list = await this.prisma.fieldReport.findMany({
      where: {
        tenantId: tenant.id,
        isPublicApproved: true,
        ...(category ? { category } : {}),
        ...(neighborhoodId ? { neighborhoodId } : {}),
      },
      include: { citizen: true, neighborhood: true, assignedOfficial: true },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((r) => this.serialize(r, true));
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async myReports(@Req() req: { user: JwtPayload }) {
    const list = await this.prisma.fieldReport.findMany({
      where: { tenantId: req.user.tenantId, citizenId: req.user.sub },
      include: { citizen: true, neighborhood: true, assignedOfficial: true },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((r) => this.serialize(r, false));
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createReport(
    @Req() req: { user: JwtPayload },
    @Body()
    body: {
      title: string;
      description: string;
      category: FieldReportCategory;
      neighborhoodId?: string;
      addressText?: string;
      lat?: number;
      lng?: number;
      mediaUrls?: string[];
      isAnonymousToPublic?: boolean;
    },
  ) {
    const count = await this.prisma.fieldReport.count({ where: { tenantId: req.user.tenantId } });
    const reportCode = `PA-XP-${new Date().getFullYear()}${String(count + 1).padStart(3, '0')}`;

    const created = await this.prisma.fieldReport.create({
      data: {
        tenantId: req.user.tenantId,
        reportCode,
        citizenId: req.user.sub,
        title: body.title,
        description: body.description,
        category: body.category,
        neighborhoodId: body.neighborhoodId || null,
        addressText: body.addressText ?? null,
        lat: body.lat ?? null,
        lng: body.lng ?? null,
        mediaUrls: body.mediaUrls ?? [],
        isAnonymousToPublic: Boolean(body.isAnonymousToPublic),
        isPublicApproved: false,
        history: {
          create: {
            status: FieldReportStatus.SUBMITTED,
            note: 'Công dân gửi phản ánh kiến nghị hiện trường',
            actorName: body.isAnonymousToPublic ? 'Công dân (ẩn danh công khai)' : req.user.fullName,
          },
        },
      },
      include: { citizen: true, neighborhood: true, assignedOfficial: true },
    });

    return this.serialize(created, false);
  }

  // Portal listing with ABAC neighborhood scoping for AREA_OFFICER
  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(
    OfficialRole.WARD_ADMIN,
    OfficialRole.LEADER,
    OfficialRole.ONE_STOP_OFFICER,
    OfficialRole.SPECIALIST,
    OfficialRole.AREA_OFFICER,
  )
  @Get()
  async listForPortal(
    @Req() req: { user: JwtPayload },
    @Query('status') status?: FieldReportStatus,
  ) {
    const areaFilter =
      req.user.role === OfficialRole.AREA_OFFICER && req.user.neighborhoodIds?.length
        ? { neighborhoodId: { in: req.user.neighborhoodIds } }
        : {};

    const list = await this.prisma.fieldReport.findMany({
      where: {
        tenantId: req.user.tenantId,
        ...(status ? { status } : {}),
        ...areaFilter,
      },
      include: { citizen: true, neighborhood: true, assignedOfficial: true },
      orderBy: { createdAt: 'desc' },
    });

    return list.map((r) => this.serialize(r, false));
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(
    OfficialRole.WARD_ADMIN,
    OfficialRole.LEADER,
    OfficialRole.ONE_STOP_OFFICER,
    OfficialRole.SPECIALIST,
    OfficialRole.AREA_OFFICER,
  )
  @Patch(':id')
  async updateReport(
    @Req() req: { user: JwtPayload },
    @Param('id') id: string,
    @Body()
    body: {
      status?: FieldReportStatus;
      isPublicApproved?: boolean;
      assignedOfficialId?: string;
      responseNote?: string;
      responseMediaUrls?: string[];
    },
  ) {
    const updated = await this.prisma.fieldReport.update({
      where: { id },
      data: {
        ...(body.status ? { status: body.status } : {}),
        ...(body.isPublicApproved !== undefined ? { isPublicApproved: body.isPublicApproved } : {}),
        ...(body.assignedOfficialId !== undefined ? { assignedOfficialId: body.assignedOfficialId || null } : {}),
        ...(body.responseNote !== undefined ? { responseNote: body.responseNote } : {}),
        ...(body.responseMediaUrls !== undefined ? { responseMediaUrls: body.responseMediaUrls } : {}),
        ...(body.status === FieldReportStatus.RESOLVED ? { resolvedAt: new Date() } : {}),
        ...(body.status
          ? {
              history: {
                create: {
                  status: body.status,
                  note: body.responseNote || `Cập nhật trạng thái phản ánh sang ${body.status}`,
                  actorName: req.user.fullName,
                },
              },
            }
          : {}),
      },
      include: { citizen: true, neighborhood: true, assignedOfficial: true },
    });

    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'UPDATE_FIELD_REPORT',
      entityType: 'FieldReport',
      entityId: id,
      detail: { status: body.status, isPublicApproved: body.isPublicApproved },
    });

    if (body.status === FieldReportStatus.RESOLVED) {
      await this.zaloNotify.sendZnsOrOaMessage({
        tenantId: req.user.tenantId,
        recipientRef: updated.citizen.phone || updated.citizen.zaloUserId,
        templateCode: 'FIELD_REPORT_RESOLVED',
        payload: { reportCode: updated.reportCode, title: updated.title },
      });
    }

    return this.serialize(updated, false);
  }
}
