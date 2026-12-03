import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AdaptersModule } from './adapters/adapters.module';
import { TenantHelper } from './common/tenant.helper';
import { JwtAuthGuard, OfficialRolesGuard } from './common/auth.guard';
import { AuthController } from './modules/auth/auth.controller';
import { ProceduresController } from './modules/procedures/procedures.controller';
import { DossiersController } from './modules/dossiers/dossiers.controller';
import { AppointmentsController } from './modules/appointments/appointments.controller';
import { FieldReportsController } from './modules/field-reports/field-reports.controller';
import { AnnouncementsController } from './modules/announcements/announcements.controller';
import { AdminController } from './modules/admin/admin.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'xuan-phuong-dev-secret',
    }),
    PrismaModule,
    AdaptersModule,
  ],
  controllers: [
    AuthController,
    ProceduresController,
    DossiersController,
    AppointmentsController,
    FieldReportsController,
    AnnouncementsController,
    AdminController,
  ],
  providers: [TenantHelper, JwtAuthGuard, OfficialRolesGuard],
})
export class AppModule {}
