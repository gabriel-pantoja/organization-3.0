import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SessionService } from '../services/session';

/** Telas que exigem sessão. Se a API falhar, vai para Entrar, onde a falha aparece ao tentar. */
export const authGuard: CanActivateFn = () => {
  const login = inject(Router).createUrlTree(['/login']);

  return inject(SessionService)
    .ensureUser()
    .pipe(
      map((user) => user !== null || login),
      catchError(() => of(login)),
    );
};
