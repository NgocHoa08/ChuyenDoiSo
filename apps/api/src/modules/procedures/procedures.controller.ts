import { Body, Controller, Get, Headers, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { OfficialRole, SubmissionMode } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantHelper } from '../../common/tenant.helper';
import { JwtAuthGuard, JwtPayload, OfficialRolesGuard, Roles } from '../../common/auth.guard';

@Controller('procedures')
export class ProceduresController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantHelper: TenantHelper,
  ) {}

  @Get()
  async list(
    @Headers('x-tenant-slug') tenantSlug?: string,
    @Query('search') search?: string,
    @Query('sector') sector?: string,
  ) {
    const tenant = await this.tenantHelper.resolveTenant(tenantSlug);
    const items = await this.prisma.procedure.findMany({
      where: {
        tenantId: tenant.id,
        isActive: true,
        ...(sector ? { sector } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { code: { contains: search, mode: 'insensitive' } },
                { sector: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { code: 'asc' },
    });

    return items.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      sector: p.sector,
      description: p.description,
      requiredDocs: p.requiredDocs,
      submissionMode: p.submissionMode,
      slaWorkingDays: p.slaWorkingDays,
      feeAmount: p.feeAmount,
      externalPortalUrl: p.externalPortalUrl,
      formSchema: Array.isArray(p.formSchemaJson) ? p.formSchemaJson : [],
    }));
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    const p = await this.prisma.procedure.findUniqueOrThrow({ where: { id } });
    return {
      id: p.id,
      code: p.code,
      name: p.name,
      sector: p.sector,
      description: p.description,
      requiredDocs: p.requiredDocs,
      submissionMode: p.submissionMode,
      slaWorkingDays: p.slaWorkingDays,
      feeAmount: p.feeAmount,
      externalPortalUrl: p.externalPortalUrl,
      formSchema: Array.isArray(p.formSchemaJson) ? p.formSchemaJson : [],
    };
  }

  @UseGuards(JwtAuthGuard, OfficialRolesGuard)
  @Roles(OfficialRole.WARD_ADMIN)
  @Post()
  async create(
    @Req() req: { user: JwtPayload },
    @Body()
    body: {
      code: string;
      name: string;
      sector: string;
      description: string;
      requiredDocs?: string[];
      submissionMode: SubmissionMode;
      slaWorkingDays: number;
      feeAmount: number;
      externalPortalUrl?: string;
      formSchema?: unknown[];
    },
  ) {
    const created = await this.prisma.procedure.create({
      data: {
        tenantId: req.user.tenantId,
        code: body.code,
        name: body.name,
        sector: body.sector,
        description: body.description,
        requiredDocs: body.requiredDocs ?? [],
        submissionMode: body.submissionMode,
        slaWorkingDays: body.slaWorkingDays,
        feeAmount: body.feeAmount,
        externalPortalUrl: body.externalPortalUrl ?? null,
        formSchemaJson: (body.formSchema ?? []) as object,
      },
    });
    await this.tenantHelper.logAudit({
      tenantId: req.user.tenantId,
      officialId: req.user.sub,
      actorName: req.user.fullName,
      action: 'CREATE_PROCEDURE',
      entityType: 'Procedure',
      entityId: created.id,
      detail: { code: created.code, name: created.name },
    });
    return created;
  }
}
