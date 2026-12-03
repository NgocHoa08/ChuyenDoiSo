import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { OfficialRole } from '@prisma/client';

export interface JwtPayload {
  sub: string;
  tenantId: string;
  actorType: 'CITIZEN' | 'OFFICIAL';
  role?: OfficialRole;
  fullName: string;
  neighborhoodIds?: string[];
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: OfficialRole[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Vui lòng đăng nhập để thực hiện thao tác này');
    }
    const token = authHeader.slice(7);
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: process.env.JWT_SECRET || 'xuan-phuong-dev-secret',
      });
      req.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập đã hết hạn hoặc không hợp lệ');
    }
  }
}

@Injectable()
export class OfficialRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user: JwtPayload | undefined = req.user;
    if (!user || user.actorType !== 'OFFICIAL') {
      throw new ForbiddenException('Chỉ tài khoản cán bộ phường mới có quyền truy cập');
    }
    const requiredRoles = this.reflector.getAllAndOverride<OfficialRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    if (!user.role || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Vai trò của bạn không có quyền thực hiện chức năng này');
    }
    return true;
  }
}
