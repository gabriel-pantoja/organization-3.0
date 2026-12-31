import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from '../../core/config/env.validation.js';
import { PASSWORD_LINK_MAIL } from './auth.constants.js';

/**
 * Envia por e-mail o link de definição de senha. O link não vai para o log:
 * quem tem o token consegue definir a senha.
 */
@Injectable()
export class PasswordLinkSender {
  private readonly logger = new Logger(PasswordLinkSender.name);

  constructor(
    private readonly mailer: MailerService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  /**
   * Não espera o envio: um servidor de e-mail lento ou fora do ar não atrasa
   * nem derruba a resposta, que assim não revela quem tem conta.
   */
  send(email: string, token: string): void {
    const link = new URL(
      '/new-password',
      this.config.get('APP_URL', { infer: true }),
    );
    link.searchParams.set('token', token);
    void this.deliver(email, link.href);
  }

  /** Roda em segundo plano: a falha é registrada, não relançada. */
  private async deliver(email: string, link: string): Promise<void> {
    try {
      await this.mailer.sendMail({
        to: email,
        subject: PASSWORD_LINK_MAIL.subject,
        template: PASSWORD_LINK_MAIL.template,
        context: { link },
        text: [
          'Organization',
          '',
          'Para definir sua senha, abra o link abaixo:',
          link,
          '',
          'O link vale 24 horas e funciona uma única vez.',
          'Se não foi você que pediu, ignore este e-mail.',
        ].join('\n'),
      });
    } catch (error) {
      this.logger.error(
        'Password link e-mail not delivered',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
