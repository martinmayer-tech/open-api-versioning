import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';
import { listenAddress } from './listen-address';

async function bootstrap(): Promise<void> {
  const { host, port } = listenAddress(process.env);
  const app = configureApp(await NestFactory.create(AppModule.register()));
  await app.listen(port, host);
}

bootstrap().catch((error: unknown) => {
  console.error('Start-up failed:', error);
  process.exitCode = 1;
});
