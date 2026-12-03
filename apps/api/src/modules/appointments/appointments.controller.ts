import { Body, Controller, Get, NotFoundException, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AppointmentStatus, OfficialRole } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload, OfficialRolesGuard, Roles } from '../../common/auth.guard';
import { ZaloNotificationAdapter } from '../../adapters/zalo-notification.adapter';

@Controller('appointments')
export class AppointmentsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantHelper: TenantHelper,
    private readonly zaloNotify: ZaloNotificationAdapter,
  ) {}

  private serialize(a: any) {
    return {
      id: a.id,
      bookingCode: a.bookingCode,
      qrCodeToken: a.qrCodeToken,
      procedureName: a.procedure?.name ?? '',
      citizenName: a.citizen?.fullName ?? '',
      citizenPhone: a.citizen?.phone ?? '',
      slotDate: a.slotDate,
      slotTime: a.slotTime,
      status: a.status,
      note: a.note ?? null,
      createdAt: a.createdAt,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async book(
    @Req() req: { user: JwtPayload },
    @Body() body: { procedureId: string; slotDate: string; slotTime: string; note?: string },
  ) {
    const count = await this.prisma.appointment.count({ where: { tenantId: req.user.tenantId } });
    const bookingCode = `LH-XP-${String(count + 1).padStart(4, '0')}`;
    const qrCodeToken = `XP-QR-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const created = await this.prisma.appointment.create({
      data: {
        tenantId: req.user.tenantId,
        bookingCode,
        qrCodeToken,
        procedureId: body.procedureId,
        citizenId: req.user.sub,
        slotDate: body.slotDate,
        slotTime: body.slotTime,
        note: body.note ?? null,
      },
      include: { procedure: true, citizen: true },
    });

    await this.zaloNotify.sendZnsOrOaMessage({
      tenantId: req.user.tenantId,
      recipientRef: created.citizen.phone || created.citizen.zaloUserId,
      templateCode: 'APPOINTMENT_CONFIRMED',
      payload: { bookingCode, slotDate: body.slotDate, slotTime: body.slotTime },
    });

    return this.serialize(created);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async myAppointments(@Req() req: { user: JwtPayload }) {
    const list = await this.prisma.appointment.findMany({
      where: { tenantId: req.user.tenantId, citizenId: req.user.sub },
      include: { procedure: true, citizen: true },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((a) => this.serialize(a));
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.LEADER, OfficialRole.ONE_STOP_OFFICER)
  @Get()
  async listForPortal(
    @Req() req: { user: JwtPayload },
    @Query('slotDate') slotDate?: string,
  ) {
    const list = await this.prisma.appointment.findMany({
      where: {
        tenantId: req.user.tenantId,
        ...(slotDate ? { slotDate } : {}),
      },
      include: { procedure: true, citizen: true },
      orderBy: [{ slotDate: 'desc' }, { slotTime: 'asc' }],
    });
    return list.map((a) => this.serialize(a));
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.ONE_STOP_OFFICER)
  @Post('check-in')
  async checkInByQr(
    @Req() req: { user: JwtPayload },
    @Body() body: { qrCodeToken: string },
  ) {
    const found = await this.prisma.appointment.findFirst({
      where: {
        tenantId: req.user.tenantId,
        OR: [{ qrCodeToken: body.qrCodeToken }, { bookingCode: body.qrCodeToken }],
      },
    });
    if (!found) {
      throw new NotFoundException('Không tìm thấy mã lịch hẹn hợp lệ');
    }
    const updated = await this.prisma.appointment.update({
      where: { id: found.id },
      data: { status: AppointmentStatus.CHECKED_IN, checkedInAt: new Date() },
      include: { procedure: true, citizen: true },
    });

    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'APPOINTMENT_CHECK_IN',
      entityType: 'Appointment',
      entityId: updated.id,
      detail: { bookingCode: updated.bookingCode },
    });

    return this.serialize(updated);
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN, OfficialRole.ONE_STOP_OFFICER)
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: AppointmentStatus },
  ) {
    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: body.status },
      include: { procedure: true, citizen: true },
    });
    return this.serialize(updated);
  }
}
