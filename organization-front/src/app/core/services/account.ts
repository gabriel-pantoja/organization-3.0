import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { NewAccount } from '../interfaces/new-account';
import type { User } from '../interfaces/user';

/** O que se faz com a conta antes de existir uma sessão. */
@Service()
export class AccountService {
  private readonly http = inject(HttpClient);

  /** Cria a conta ainda sem senha; a API gera o link para defini-la. */
  register(account: NewAccount): Observable<User> {
    return this.http.post<User>('/api/auth/register', account);
  }

  /** A API responde igual, exista ou não uma conta com o e-mail. */
  requestPasswordLink(email: string): Observable<void> {
    return this.http.post<void>('/api/auth/password-links', { email });
  }

  /** Vai o token do link, nunca o id: a API o tira do token conferido. */
  setPassword(token: string, password: string): Observable<void> {
    return this.http.put<void>('/api/auth/password', { token, password });
  }
}
