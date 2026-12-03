import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ZaloNotificationAdapter {
  private readonly logger = new Logger(ZaloNotificationAdapter.name);
  private readonly mode = process.env.ZALO_ADAPTER_MODE || 'mock';

  constructor(private readonly prisma: PrismaService) {}

  async sendZnsOrOaMessage(params: {
    tenantId: string;
    recipientRef: string;
    templateCode: string;
    payload: Record<string, unknown>;
  }) {
    const status = this.mode === 'live' ? 'SENT_LIVE' : 'MOCK_SENT';
    this.logger.log(
      `[ZaloNotificationAdapter:${this.mode}] template=${params.templateCode} to=${params.recipientRef} payload=${JSON.stringify(params.payload)}`,
    );

    await this.prisma.notificationLog.create({
      data: {
        tenantId: params.tenantId,
        channel: 'ZALO_OA_ZNS',
        recipientRef: params.recipientRef,
        templateCode: params.templateCode,
        payloadJson: params.payload as object,
        status,
      },
    });

    return { ok: true, status };
  }
}
