import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, LessThan, Repository } from 'typeorm';
import { runInTransaction } from '../../core/database/run-in-transaction.js';
import { REFRESH_TOKEN } from '../../core/security/security.constants.js';
import { REFRESH_GRACE_MS } from './auth.constants.js';
import { InvalidSessionError } from '../../core/errors/invalid-session.error.js';
import { RefreshToken } from './entities/refresh-token.entity.js';
import {
  type IssuedRefreshToken,
  type RefreshClaims,
  SessionTokenService,
  type SessionTokens,
} from '../../core/security/session-token.service.js';

/** Data de vencimento sem milissegundos, como no `exp` do token. */
const newExpiration = (): Date =>
  new Date(
    (Math.floor(Date.now() / 1000) + REFRESH_TOKEN.expiresInSeconds) * 1000,
  );

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokens: Repository<RefreshToken>,
    private readonly tokens: SessionTokenService,
  ) {}

  /** Abre uma sessão (uma família nova de tokens). */
  async start(userId: string): Promise<SessionTokens> {
    await this.refreshTokens.delete({
      userId,
      expiresAt: LessThan(new Date()),
    });

    const issued: IssuedRefreshToken = {
      userId,
      tokenId: randomUUID(),
      familyId: randomUUID(),
      expiresAt: newExpiration(),
    };
    await this.refreshTokens.insert(this.toRow(issued));
    return this.tokens.sign(issued);
  }

  /** Troca o refresh token por outro da mesma família. */
  async refresh(token: unknown): Promise<SessionTokens> {
    const claims = await this.tokens.verifyRefresh(token);
    const next = await this.rotate(claims);
    return this.tokens.sign(next ?? (await this.reuse(claims)));
  }

  /** Encerra a sessão do token. Sem token válido, não há o que revogar. */
  async end(token: unknown): Promise<void> {
    let claims: RefreshClaims;
    try {
      claims = await this.tokens.verifyRefresh(token);
    } catch (error) {
      if (error instanceof InvalidSessionError) return;
      throw error;
    }
    await this.revokeFamily(claims.familyId);
  }

  async revokeAll(
    userId: string,
    manager: EntityManager = this.refreshTokens.manager,
  ): Promise<void> {
    await manager.update(
      RefreshToken,
      { userId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  /** `null` se o token já não é o atual. */
  private async rotate({
    userId,
    tokenId,
    familyId,
  }: RefreshClaims): Promise<IssuedRefreshToken | null> {
    const next: IssuedRefreshToken = {
      userId,
      familyId,
      tokenId: randomUUID(),
      expiresAt: newExpiration(),
    };

    return runInTransaction(this.refreshTokens.manager, async (manager) => {
      // A condição no UPDATE garante que só uma chamada simultânea troca.
      const { affected } = await manager.update(
        RefreshToken,
        { id: tokenId, rotatedAt: IsNull(), revokedAt: IsNull() },
        { rotatedAt: new Date(), replacedById: next.tokenId },
      );
      if (affected !== 1) return null;

      await manager.insert(RefreshToken, this.toRow(next));
      return next;
    });
  }

  /**
   * Token já trocado. Logo depois da troca é uma chamada simultânea e recebe o
   * substituto; mais tarde é sinal de cópia, e a sessão inteira cai.
   */
  private async reuse({
    userId,
    tokenId,
    familyId,
  }: RefreshClaims): Promise<IssuedRefreshToken> {
    const used = await this.refreshTokens.findOneBy({ id: tokenId });
    if (!used?.rotatedAt || used.revokedAt || !used.replacedById) {
      throw new InvalidSessionError();
    }
    if (Date.now() - used.rotatedAt.getTime() > REFRESH_GRACE_MS) {
      await this.revokeFamily(familyId);
      throw new InvalidSessionError();
    }

    const next = await this.refreshTokens.findOneBy({ id: used.replacedById });
    if (!next || next.revokedAt) {
      throw new InvalidSessionError();
    }
    return { userId, familyId, tokenId: next.id, expiresAt: next.expiresAt };
  }

  private async revokeFamily(familyId: string): Promise<void> {
    await this.refreshTokens.update(
      { familyId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  private toRow({ tokenId, userId, familyId, expiresAt }: IssuedRefreshToken) {
    return { id: tokenId, userId, familyId, expiresAt };
  }
}
