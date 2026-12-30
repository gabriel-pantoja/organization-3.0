import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JWT_ALGORITHM } from '../../core/security/security.constants.js';
import { PASSWORD_TOKEN } from './auth.constants.js';
import { InvalidPasswordLinkError } from './errors/invalid-password-link.error.js';

export interface PasswordTokenData {
  userId: string;
  tokenId: string;
}

@Injectable()
export class PasswordTokenService {
  constructor(private readonly jwt: JwtService) {}

  async create(userId: string): Promise<{ token: string; tokenId: string }> {
    const tokenId = randomUUID();
    const token = await this.jwt.signAsync(
      { sub: userId, jti: tokenId, type: PASSWORD_TOKEN.type },
      { expiresIn: PASSWORD_TOKEN.expiresInSeconds },
    );
    return { token, tokenId };
  }

  /** Confere assinatura, validade e finalidade do token. */
  async verify(token: string): Promise<PasswordTokenData> {
    let payload: { sub?: unknown; jti?: unknown; type?: unknown };
    try {
      payload = await this.jwt.verifyAsync(token, {
        algorithms: [JWT_ALGORITHM],
      });
    } catch {
      throw new InvalidPasswordLinkError();
    }

    const { sub, jti, type } = payload;
    if (
      type !== PASSWORD_TOKEN.type ||
      typeof sub !== 'string' ||
      typeof jti !== 'string'
    ) {
      throw new InvalidPasswordLinkError();
    }

    return { userId: sub, tokenId: jti };
  }
}
