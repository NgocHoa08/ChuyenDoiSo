import { Body, Controller, Get, Headers, Patch, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload } from '../../common/auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly tenantHelper: TenantHelper,
  ) {}

  @Get('tenant/config')
  async getTenantConfig(@Headers('x-tenant-slug') tenantSlug?: string) {
    const tenant = await this.tenantHelper.resolveTenant(tenantSlug);
    const neighborhoods = await this.prisma.neighborhood.findMany({
      where: { tenantId: tenant.id },
      orderBy: { orderNumber: 'asc' },
    });
    return { tenant, neighborhoods };
  }

  @Post('official/login')
  async officialLogin(
    @Body() body: { username: string; password: string },
    @Headers('x-tenant-slug') tenantSlug?: string,
  ) {
    const tenant = await this.tenantHelper.resolveTenant(tenantSlug);
    const official = await this.prisma.officialUser.findUnique({
      where: { tenantId_username: { tenantId: tenant.id, username: body.username } },
    });
    if (!official || !official.isActive) {
      throw new UnauthorizedException('Sai tên đăng nhập hoặc tài khoản bị khóa');
    }
    const valid = await bcrypt.compare(body.password, official.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Mật khẩu không chính xác');
    }
    const payload: JwtPayload = {
      sub: official.id,
      tenantId: tenant.id,
      actorType: 'OFFICIAL',
      role: official.role,
      fullName: official.fullName,
      neighborhoodIds: official.neighborhoodIds,
    };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET || 'xuan-phuong-dev-secret',
      expiresIn: '24h',
    });

    await this.tenantHelper.logAudit({
      tenantId: tenant.id,
      officialId: official.id,
      actorName: official.fullName,
      action: 'OFFICIAL_LOGIN',
      entityType: 'OfficialUser',
      entityId: official.id,
    });

    return {
      accessToken,
      user: {
        id: official.id,
        username: official.username,
        fullName: official.fullName,
        role: official.role,
        department: official.department,
        neighborhoodIds: official.neighborhoodIds,
      },
      tenant,
    };
  }

  @Post('citizen/zalo-login')
  async citizenZaloLogin(
    @Body() body: { zaloUserId: string; fullName?: string; avatarUrl?: string; phone?: string },
    @Headers('x-tenant-slug') tenantSlug?: string,
  ) {
    const tenant = await this.tenantHelper.resolveTenant(tenantSlug);
    const zaloUserId = body.zaloUserId || 'zalo-demo-xuan-phuong-01';

    let citizen = await this.prisma.citizenUser.findUnique({
      where: { tenantId_zaloUserId: { tenantId: tenant.id, zaloUserId } },
      include: { neighborhood: true },
    });

    if (!citizen) {
      citizen = await this.prisma.citizenUser.create({
        data: {
          tenantId: tenant.id,
          zaloUserId,
          fullName: body.fullName || 'Công dân Phường Xuân Phương',
          avatarUrl: body.avatarUrl ?? null,
          phone: body.phone ?? null,
        },
        include: { neighborhood: true },
      });
    } else if (body.phone && !citizen.phone) {
      citizen = await this.prisma.citizenUser.update({
        where: { id: citizen.id },
        data: { phone: body.phone },
        include: { neighborhood: true },
      });
    }

    const payload: JwtPayload = {
      sub: citizen.id,
      tenantId: tenant.id,
      actorType: 'CITIZEN',
      fullName: citizen.fullName,
    };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET || 'xuan-phuong-dev-secret',
      expiresIn: '7d',
    });

    return {
      accessToken,
      profile: {
        id: citizen.id,
        zaloUserId: citizen.zaloUserId,
        fullName: citizen.fullName,
        phone: citizen.phone,
        cccdNumber: citizen.cccdNumber,
        addressDetail: citizen.addressDetail,
        neighborhoodId: citizen.neighborhoodId,
        neighborhoodName: citizen.neighborhood?.displayName ?? null,
        isIdentityLinked: citizen.isIdentityLinked,
        avatarUrl: citizen.avatarUrl,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('citizen/link-identity')
  async linkCitizenIdentity(
    @Req() req: { user: JwtPayload },
    @Body()
    body: {
      fullName: string;
      phone: string;
      cccdNumber?: string;
      neighborhoodId?: string;
      addressDetail?: string;
    },
  ) {
    const updated = await this.prisma.citizenUser.update({
      where: { id: req.user.sub },
      data: {
        fullName: body.fullName,
        phone: body.phone,
        cccdNumber: body.cccdNumber ?? undefined,
        neighborhoodId: body.neighborhoodId || null,
        addressDetail: body.addressDetail ?? undefined,
        isIdentityLinked: Boolean(body.phone && body.fullName),
      },
      include: { neighborhood: true },
    });

    return {
      id: updated.id,
      zaloUserId: updated.zaloUserId,
      fullName: updated.fullName,
      phone: updated.phone,
      cccdNumber: updated.cccdNumber,
      addressDetail: updated.addressDetail,
      neighborhoodId: updated.neighborhoodId,
      neighborhoodName: updated.neighborhood?.displayName ?? null,
      isIdentityLinked: updated.isIdentityLinked,
      avatarUrl: updated.avatarUrl,
    };
  }
}
