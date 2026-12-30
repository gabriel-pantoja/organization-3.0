import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { ACCESS_TOKEN } from './core/security/security.constants.js';
import { DomainExceptionFilter } from './core/filters/domain-exception.filter.js';
import type { EnvironmentVariables } from './core/config/env.validation.js';

/** Configuração global, usada pelo `main.ts` e pelos testes e2e. */
export function setupApp(app: INestApplication): void {
  // Antes do resto, para valer em toda resposta (os padrões servem ao Swagger).
  app.useSecurityHeaders();
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new DomainExceptionFilter());
  app.enableShutdownHooks();

  const config =
    app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);
  if (config.get('NODE_ENV', { infer: true }) !== 'production') {
    const document = new DocumentBuilder()
      .setTitle('Organization API')
      .addCookieAuth(ACCESS_TOKEN.cookie)
      .build();
    SwaggerModule.setup(
      'docs',
      app,
      () => SwaggerModule.createDocument(app, document),
      { useGlobalPrefix: true },
    );
  }
}
