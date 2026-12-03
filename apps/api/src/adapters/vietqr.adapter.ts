import { Injectable } from '@nestjs/common';

@Injectable()
export class VietQrAdapter {
  generateQrUrl(params: { amount: number; addInfo: string }): string {
    const bankBin = process.env.VIETQR_BANK_BIN || '970436';
    const accountNo = process.env.VIETQR_ACCOUNT_NO || '0123456789';
    const accountName = encodeURIComponent(process.env.VIETQR_ACCOUNT_NAME || 'UBND PHUONG XUAN PHUONG');
    const info = encodeURIComponent(params.addInfo);
    return `https://img.vietqr.io/image/${bankBin}-${accountNo}-compact2.png?amount=${params.amount}&addInfo=${info}&accountName=${accountName}`;
  }
}
