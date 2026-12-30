import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ACCESS_TOKEN,
  JWT_ALGORITHM,
  REFRESH_TOKEN,
} from './security.constants.js';
import { InvalidSessionError } from '../errors/invalid-session.error.js';

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshClaims {
  userId: string;
  tokenId: string;
  familyId: string;
}

export type IssuedRefreshToken = RefreshClaims & { expiresAt: Date };

@Injectable()
export class SessionTokenService {
  constructor(private readonly jwt: JwtService) {}

  /** Assina o par de tokens. O refresh vence junto com o registro no banco. */
  async sign({
    userId,
    tokenId,
    familyId,
    expiresAt,
  }: IssuedRefreshToken): Promise<SessionTokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { sub: userId, jti: randomUUID(), type: ACCESS_TOKEN.type },
        { expiresIn: ACCESS_TOKEN.expiresInSeconds },
      ),
      this.jwt.signAsync({
        sub: userId,
        jti: tokenId,
        family: familyId,
        type: REFRESH_TOKEN.type,
        exp: Math.floor(expiresAt.getTime() / 1000),
      }),
    ]);
    return { accessToken, refreshToken };
  }

  async verifyAccess(token: unknown): Promise<{ userId: string }> {
    const { sub } = await this.verify(token, ACCESS_TOKEN.type);
    return { userId: sub };
  }

  async verifyRefresh(token: unknown): Promise<RefreshClaims> {
    const { sub, jti, family } = await this.verify(token, REFRESH_TOKEN.type);
    if (typeof family !== 'string') {
      throw new InvalidSessionError();
    }
    return { userId: sub, tokenId: jti, familyId: family };
  }

  /** Confere assinatura, validade e finalidade do token. */
  private async verify(token: unknown, expectedType: string) {
    if (typeof token !== 'string') {
      throw new InvalidSessionError();
    }

    let payload: {
      sub?: unknown;
      jti?: unknown;
      type?: unknown;
      family?: unknown;
    };
    try {
      payload = await this.jwt.verifyAsync(token, {
        algorithms: [JWT_ALGORITHM],
      });
    } catch {
      throw new InvalidSessionError();
    }

    const { sub, jti, type, family } = payload;
    if (
      type !== expectedType ||
      typeof sub !== 'string' ||
      typeof jti !== 'string'
    ) {
      throw new InvalidSessionError();
    }
    return { sub, jti, family };
  }
}
