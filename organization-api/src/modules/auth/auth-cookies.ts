import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import type { EnvironmentVariables } from '../../core/config/env.validation.js';
import {
  ACCESS_TOKEN,
  REFRESH_TOKEN,
} from '../../core/security/security.constants.js';
import type { SessionTokens } from '../../core/security/session-token.service.js';

@Injectable()
export class AuthCookies {
  constructor(
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  set(response: Response, { accessToken, refreshToken }: SessionTokens): void {
    response.cookie(ACCESS_TOKEN.cookie, accessToken, {
      ...this.options(ACCESS_TOKEN.path),
      maxAge: ACCESS_TOKEN.expiresInSeconds * 1000,
    });
    response.cookie(REFRESH_TOKEN.cookie, refreshToken, {
      ...this.options(REFRESH_TOKEN.path),
      maxAge: REFRESH_TOKEN.expiresInSeconds * 1000,
    });
  }

  clear(response: Response): void {
    for (const { cookie, path } of [ACCESS_TOKEN, REFRESH_TOKEN]) {
      response.clearCookie(cookie, this.options(path));
    }
  }

  readRefreshToken(request: Request): unknown {
    return request.cookies?.[REFRESH_TOKEN.cookie];
  }

  private options(path: string): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.config.get('NODE_ENV', { infer: true }) === 'production',
      path,
    };
  }
}
