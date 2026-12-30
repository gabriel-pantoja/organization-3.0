import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SessionService } from '../services/session';

/** Telas de acesso: quem já entrou vai para a Home. Se a API falhar, a tela abre. */
export const guestGuard: CanActivateFn = () => {
  const home = inject(Router).createUrlTree(['/home']);

  return inject(SessionService)
    .ensureUser()
    .pipe(
      map((user) => user === null || home),
      catchError(() => of(true)),
    );
};
