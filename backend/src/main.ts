import 'dotenv/config'; // must stay first, so env vars exist before other modules read them
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { EnvService } from './common/env/env.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const env = app.get(EnvService);

  // No cookies involved here anymore: the Next.js frontend is the only
  // caller, server-to-server, and authenticates with a Bearer token.
  app.enableCors({
    origin: env.get('FRONTEND_ORIGIN') ?? 'http://localhost:3000',
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  await app.listen(env.getNumber('PORT', 3001), '0.0.0.0');
}
bootstrap();
