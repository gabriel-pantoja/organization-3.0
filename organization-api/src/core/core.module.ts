import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppConfigModule } from './config/app-config.module.js';
import type { EnvironmentVariables } from './config/env.validation.js';
import { ApiThrottlerGuard } from './guards/api-throttler.guard.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RATE_LIMIT } from './security/security.constants.js';
import { SessionTokenService } from './security/session-token.service.js';

/** O que existe uma vez na aplicação: configuração, JWT e proteção das rotas. */
@Global()
@Module({
  imports: [
    AppConfigModule,
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        secret: config.get('JWT_SECRET', { infer: true }),
      }),
    }),
    ThrottlerModule.forRoot([
      { ttl: RATE_LIMIT.ttlMs, limit: RATE_LIMIT.default },
    ]),
  ],
  providers: [
    SessionTokenService,
    // A ordem importa: o limite conta antes de a sessão ser conferida.
    { provide: APP_GUARD, useClass: ApiThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
  exports: [SessionTokenService],
})
export class CoreModule {}
