import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ACCESS_TOKEN } from '../security/security.constants.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { SessionTokenService } from '../security/session-token.service.js';

export type AuthenticatedRequest = Request & { userId?: string };

/** Exige o cookie de acesso em toda rota que não seja `@Public()`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: SessionTokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { userId } = await this.tokens.verifyAccess(
      request.cookies?.[ACCESS_TOKEN.cookie],
    );
    request.userId = userId;
    return true;
  }
}
