import { Injectable, Logger } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class StorageAdapter {
  private readonly logger = new Logger(StorageAdapter.name);
  private readonly s3Client: S3Client | null;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;
  private readonly localUploadDir: string;

  constructor() {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    this.bucket = process.env.R2_BUCKET_NAME || 'xuan-phuong-media';
    this.publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL || '').replace(/\/$/, '');
    this.localUploadDir = path.join(process.cwd(), 'uploads');

    if (accountId && accessKeyId && secretAccessKey) {
      this.s3Client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey },
      });
      this.logger.log('StorageAdapter initialized in Cloudflare R2 (S3) mode');
    } else {
      this.s3Client = null;
      if (!fs.existsSync(this.localUploadDir)) {
        fs.mkdirSync(this.localUploadDir, { recursive: true });
      }
      this.logger.warn('R2 credentials missing — StorageAdapter running in local disk fallback mode (./uploads)');
    }
  }

  async uploadFile(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    folder = 'general',
  ): Promise<{ url: string; key: string }> {
    const ext = path.extname(originalName) || '.bin';
    const key = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

    if (this.s3Client) {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: buffer,
          ContentType: mimeType,
        }),
      );
      const url = this.publicBaseUrl ? `${this.publicBaseUrl}/${key}` : `https://${this.bucket}.r2.dev/${key}`;
      return { url, key };
    }

    const fullPath = path.join(this.localUploadDir, key);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, buffer);
    const port = process.env.PORT || 4000;
    return { url: `http://localhost:${port}/uploads/${key}`, key };
  }
}
