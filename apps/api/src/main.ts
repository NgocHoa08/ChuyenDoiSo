import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: false }));

  const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((s) => s.trim());

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });

  app.useStaticAssets(path.join(process.cwd(), 'uploads'), { prefix: '/uploads/' });

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  console.log(`UBND Phuong Xuan Phuong API running at http://localhost:${port}/api/v1`);
}

bootstrap();
