import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { SessionService } from '../services/session';

/** Rotas em que o 401 não significa acesso vencido. `/api/auth/me` fica de fora da lista. */
const NOT_RENEWABLE = [
  '/api/auth/login',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/register',
  '/api/auth/password',
  '/api/auth/password-links',
];

const isUnauthorized = (error: unknown) =>
  error instanceof HttpErrorResponse && error.status === 401;

/** No 401, renova a sessão uma vez e repete a requisição. */
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  if (NOT_RENEWABLE.includes(request.url)) return next(request);

  const session = inject(SessionService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!isUnauthorized(error)) return throwError(() => error);

      return session.refresh().pipe(
        switchMap(() => next(request)),
        catchError((failure: unknown) => {
          if (isUnauthorized(failure)) {
            // Visitante não é redirecionado: quem decide a tela dele é o guard.
            const wasSignedIn = session.user() !== null;
            session.forget();
            if (wasSignedIn) void router.navigateByUrl('/login');
          }
          return throwError(() => failure);
        }),
      );
    }),
  );
};
