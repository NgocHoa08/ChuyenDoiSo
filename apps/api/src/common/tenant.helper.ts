import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantHelper {
  constructor(private readonly prisma: PrismaService) {}

  async resolveTenant(slug?: string) {
    const targetSlug = slug || process.env.DEFAULT_TENANT_SLUG || 'xuan-phuong';
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: targetSlug },
    });
    if (!tenant) {
      throw new NotFoundException(`Không tìm thấy đơn vị hành chính "${targetSlug}"`);
    }
    return tenant;
  }

  async logAudit(params: {
    tenantId: string;
    officialId?: string;
    actorName: string;
    action: string;
    entityType: string;
    entityId: string;
    detail?: Record<string, unknown>;
  }) {
    await this.prisma.auditLog.create({
      data: {
        tenantId: params.tenantId,
        officialId: params.officialId ?? null,
        actorName: params.actorName,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        detailJson: (params.detail ?? {}) as object,
      },
    });
  }
}
