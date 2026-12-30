import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, shareReplay, tap, throwError } from 'rxjs';
import type { Credentials } from '../interfaces/credentials';
import type { PasswordChange } from '../interfaces/password-change';
import type { Profile } from '../interfaces/profile';
import type { User } from '../interfaces/user';

/** A sessão vive em cookies `httpOnly`: aqui fica só quem é a pessoa. */
@Service()
export class SessionService {
  private readonly http = inject(HttpClient);
  private readonly current = signal<User | null>(null);
  /** `false` até a API dizer se há sessão. */
  private known = false;
  private loading: Observable<User | null> | null = null;
  private refreshing: Observable<void> | null = null;

  /** Quem está na sessão, ou `null`. */
  readonly user = this.current.asReadonly();

  login(credentials: Credentials): Observable<User> {
    return this.http
      .post<User>('/api/auth/login', credentials)
      .pipe(tap((user) => this.remember(user)));
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', null).pipe(tap(() => this.forget()));
  }

  /** Quem está na sessão, perguntando à API só enquanto não se sabe. */
  ensureUser(): Observable<User | null> {
    if (this.known) return of(this.current());

    this.loading ??= this.http.get<User>('/api/auth/me').pipe(
      tap((user) => this.remember(user)),
      catchError((error: unknown) => {
        // 401 é a resposta "não há sessão"; o resto é falha e segue adiante.
        if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
          return throwError(() => error);
        }
        this.forget();
        return of(null);
      }),
      finalize(() => (this.loading = null)),
      shareReplay(1),
    );
    return this.loading;
  }

  /** Renova os cookies. Quem pedir durante a renovação espera a mesma. */
  refresh(): Observable<void> {
    this.refreshing ??= this.http.post<void>('/api/auth/refresh', null).pipe(
      finalize(() => (this.refreshing = null)),
      shareReplay(1),
    );
    return this.refreshing;
  }

  /** Esquece a pessoa sem chamar a API: a sessão já não vale. */
  forget(): void {
    this.known = true;
    this.current.set(null);
  }

  updateProfile(profile: Profile): Observable<User> {
    return this.http.patch<User>('/api/users/me', profile).pipe(tap((user) => this.remember(user)));
  }

  changePassword(change: PasswordChange): Observable<void> {
    return this.http.patch<void>('/api/users/me/password', change);
  }

  private remember(user: User): void {
    this.known = true;
    this.current.set(user);
  }
}
