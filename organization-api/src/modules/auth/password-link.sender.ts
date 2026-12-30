import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from '../../core/config/env.validation.js';

/**
 * Entrega o link de definição de senha. Enquanto não há envio de e-mail
 * (backlog), o link aparece no log, e só em desenvolvimento: quem tem o token
 * consegue definir a senha.
 */
@Injectable()
export class PasswordLinkSender {
  private readonly logger = new Logger(PasswordLinkSender.name);

  constructor(
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async send(email: string, token: string): Promise<void> {
    if (this.config.get('NODE_ENV', { infer: true }) !== 'development') {
      this.logger.warn('Password link not delivered: e-mail is not available');
      return;
    }

    const link = new URL(
      '/new-password',
      this.config.get('APP_URL', { infer: true }),
    );
    link.searchParams.set('token', token);
    this.logger.log(`Password link for ${email}: ${link.href}`);
  }
}
