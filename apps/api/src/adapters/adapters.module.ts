import { Global, Module } from '@nestjs/common';
import { StorageAdapter } from './storage.adapter';
import { ZaloNotificationAdapter } from './zalo-notification.adapter';
import { VietQrAdapter } from './vietqr.adapter';

@Global()
@Module({
  providers: [StorageAdapter, ZaloNotificationAdapter, VietQrAdapter],
  exports: [StorageAdapter, ZaloNotificationAdapter, VietQrAdapter],
})
export class AdaptersModule {}
