import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { DataSource } from 'typeorm';
import { runInTransaction } from '../../core/database/run-in-transaction.js';
import type { User } from '../users/entities/user.entity.js';
import { type NewUser, UsersService } from '../users/users.service.js';
import { InvalidCredentialsError } from './errors/invalid-credentials.error.js';
import { InvalidPasswordLinkError } from './errors/invalid-password-link.error.js';
import { InvalidSessionError } from '../../core/errors/invalid-session.error.js';
import { PasswordLinkSender } from './password-link.sender.js';
import { PasswordTokenService } from './password-token.service.js';
import type { SessionTokens } from '../../core/security/session-token.service.js';
import { SessionsService } from './sessions.service.js';
import { WrongCurrentPasswordError } from './errors/wrong-current-password.error.js';

@Injectable()
export class AuthService {
  private fallbackHash?: Promise<string>;

  constructor(
    private readonly users: UsersService,
    private readonly passwordTokens: PasswordTokenService,
    private readonly passwordLinks: PasswordLinkSender,
    private readonly sessions: SessionsService,
    private readonly dataSource: DataSource,
  ) {}

  /** Cria o usuário ainda sem senha e entrega o link para defini-la. */
  async register(newUser: NewUser): Promise<User> {
    const user = await this.users.create(newUser);
    await this.sendPasswordLink(user);
    return user;
  }

  /**
   * Recuperação de senha, que também serve a quem perdeu o primeiro link.
   * E-mail sem conta não é erro: a resposta não revela quem tem cadastro.
   */
  async requestPasswordLink(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (user) {
      await this.sendPasswordLink(user);
    }
  }

  /** O id do usuário sai só do token verificado. */
  async setPassword(token: string, password: string): Promise<void> {
    const { userId, tokenId } = await this.passwordTokens.verify(token);
    const passwordHash = await argon2.hash(password);

    // Senha e sessões mudam juntas, ou nada muda.
    await runInTransaction(this.dataSource.manager, async (manager) => {
      if (
        !(await this.users.setPassword(userId, tokenId, passwordHash, manager))
      ) {
        throw new InvalidPasswordLinkError();
      }
      await this.sessions.revokeAll(userId, manager);
    });
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ user: User; tokens: SessionTokens }> {
    const user = await this.users.findForLogin(email);
    // Sem conta ou sem senha, confere um hash qualquer: a resposta demora o
    // mesmo e não revela se o e-mail está cadastrado.
    const hash = user?.passwordHash ?? (await this.getFallbackHash());
    const matches = await argon2.verify(hash, password);

    if (!user?.passwordHash || !matches) {
      throw new InvalidCredentialsError();
    }
    return { user, tokens: await this.sessions.start(user.id) };
  }

  /**
   * Troca a senha de quem está logado. Todas as sessões caem e uma nova é
   * aberta, para este aparelho continuar dentro.
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<SessionTokens> {
    const hash = await this.users.findPasswordHash(userId);
    if (!hash || !(await argon2.verify(hash, currentPassword))) {
      throw new WrongCurrentPasswordError();
    }

    const passwordHash = await argon2.hash(newPassword);
    await runInTransaction(this.dataSource.manager, async (manager) => {
      await this.users.updatePassword(userId, passwordHash, manager);
      await this.sessions.revokeAll(userId, manager);
    });
    return this.sessions.start(userId);
  }

  /** Usuário da sessão. */
  async me(userId: string): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new InvalidSessionError();
    }
    return user;
  }

  /** O link novo invalida o anterior. */
  private async sendPasswordLink({ id, email }: User): Promise<void> {
    const { token, tokenId } = await this.passwordTokens.create(id);
    await this.users.setPasswordTokenId(id, tokenId);
    await this.passwordLinks.send(email, token);
  }

  private getFallbackHash(): Promise<string> {
    this.fallbackHash ??= argon2.hash(randomUUID());
    return this.fallbackHash;
  }
}
