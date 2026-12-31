import { fileURLToPath } from 'node:url';
import type { MailerOptions } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import type { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from '../../core/config/env.validation.js';

/** Porta em que o SMTP já começa cifrado; nas outras, a cifra é negociada. */
const SMTPS_PORT = 465;

export function mailOptions(
  config: ConfigService<EnvironmentVariables, true>,
): MailerOptions {
  const port = config.get('MAIL_PORT', { infer: true });
  const user = config.get('MAIL_USER', { infer: true });
  const pass = config.get('MAIL_PASSWORD', { infer: true });

  return {
    transport: {
      host: config.get('MAIL_HOST', { infer: true }),
      port,
      secure: port === SMTPS_PORT,
      // O Mailpit, em desenvolvimento, não pede autenticação.
      ...(user && pass && { auth: { user, pass } }),
    },
    defaults: { from: config.get('MAIL_FROM', { infer: true }) },
    template: {
      // ESM não tem `__dirname`.
      dir: fileURLToPath(new URL('./templates', import.meta.url)),
      adapter: new HandlebarsAdapter(),
      options: { strict: true },
    },
  };
}
