import { Body, Controller, Get, Headers, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AnnouncementCategory, AnnouncementStatus, OfficialRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload, OfficialRolesGuard, Roles } from '../../common/auth.guard';
import { ZaloNotificationAdapter } from '../../adapters/zalo-notification.adapter';

@Controller('announcements')
export class AnnouncementsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantHelper: TenantHelper,
    private readonly zaloNotify: ZaloNotificationAdapter,
  ) {}

  @Get('public')
  async publicList(
    @Headers('x-tenant-slug') tenantSlug?: string,
    @Query('category') category?: AnnouncementCategory,
    @Query('neighborhoodId') neighborhoodId?: string,
  ) {
    const tenant = await this.tenantHelper.resolveTenant(tenantSlug);
    const items = await this.prisma.announcement.findMany({
      where: {
        tenantId: tenant.id,
        status: AnnouncementStatus.PUBLISHED,
        ...(category ? { category } : {}),
      },
      orderBy: [{ isEmergency: 'desc' }, { publishedAt: 'desc' }],
    });

    if (!neighborhoodId) return items;
    return items.filter(
      (item) => item.targetNeighborhoodIds.length === 0 || item.targetNeighborhoodIds.includes(neighborhoodId),
    );
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(
    OfficialRole.WARD_ADMIN,
    OfficialRole.LEADER,
    OfficialRole.ONE_STOP_OFFICER,
    OfficialRole.AREA_OFFICER,
  )
  @Get()
  async listForPortal(@Req() req: { user: JwtPayload }) {
    return this.prisma.announcement.findMany({
      where: { tenantId: req.user.tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER, OfficialRole.ONE_STOP_OFFICER, OfficialRole.AREA_OFFICER)
  @Post()
  async create(
    @Req() req: { user: JwtPayload },
    @Body()
    body: {
      title: string;
      summary: string;
      content: string;
      category: AnnouncementCategory;
      isEmergency?: boolean;
      coverImageUrl?: string;
      targetNeighborhoodIds?: string[];
      publishImmediately?: boolean;
    },
  ) {
    const canAutoPublish =
      req.user.role === OfficialRole.LEADER || req.user.role === OfficialRole.WARD_ADMIN || !body.isEmergency;
    const status =
      body.publishImmediately && canAutoPublish
        ? AnnouncementStatus.PUBLISHED
        : AnnouncementStatus.PENDING_APPROVAL;

    const created = await this.prisma.announcement.create({
      data: {
        tenantId: req.user.tenantId,
        title: body.title,
        summary: body.summary,
        content: body.content,
        category: body.category,
        isEmergency: Boolean(body.isEmergency),
        coverImageUrl: body.coverImageUrl ?? null,
        targetNeighborhoodIds: body.targetNeighborhoodIds ?? [],
        status,
        authorId: req.user.sub,
        approvedById: status === AnnouncementStatus.PUBLISHED ? req.user.sub : null,
        publishedAt: status === AnnouncementStatus.PUBLISHED ? new Date() : null,
      },
    });

    if (status === AnnouncementStatus.PUBLISHED && created.isEmergency) {
      await this.zaloNotify.sendZnsOrOaMessage({
        tenantId: req.user.tenantId,
        recipientRef: 'BROADCAST_NEIGHBORHOODS',
        templateCode: 'EMERGENCY_ALERT',
        payload: { title: created.title, targetNeighborhoodIds: created.targetNeighborhoodIds },
      });
    }

    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'CREATE_ANNOUNCEMENT',
      entityType: 'Announcement',
      entityId: created.id,
      detail: { title: created.title, status },
    });

    return created;
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER)
  @Patch(':id/approve')
  async approveAndPublish(@Req() req: { user: JwtPayload }, @Param('id') id: string) {
    const updated = await this.prisma.announcement.update({
      where: { id },
      data: {
        status: AnnouncementStatus.PUBLISHED,
        approvedById: req.user.sub,
        publishedAt: new Date(),
      },
    });

    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'APPROVE_ANNOUNCEMENT',
      entityType: 'Announcement',
      entityId: id,
    });

    return updated;
  }
}
