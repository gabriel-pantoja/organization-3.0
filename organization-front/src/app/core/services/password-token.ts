import { Service } from '@angular/core';
import type { PasswordToken } from '../interfaces/password-token';

@Service()
export class PasswordTokenService {
  /**
   * Lê o JWT do link, sem conferir a assinatura: isso só a API consegue fazer.
   * Serve para a navegação; na hora de salvar a senha, envie o token, nunca o id.
   */
  decode(token: string | null): PasswordToken | null {
    const parts = token?.split('.');
    if (parts?.length !== 3) return null;

    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      const { sub, exp } = payload;
      const expired = typeof exp === 'number' && exp * 1000 <= Date.now();
      const hasUser = typeof sub === 'number' || (typeof sub === 'string' && sub !== '');

      return hasUser && !expired ? { userId: String(sub) } : null;
    } catch {
      return null;
    }
  }
}
