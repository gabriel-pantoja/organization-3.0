import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PasswordTokenService } from '../services/password-token';

/** Só abre a tela com um token legível e dentro da validade no endereço (`?token=`). */
export const passwordTokenGuard: CanActivateFn = (route) => {
  const token = route.queryParamMap.get('token');

  return inject(PasswordTokenService).decode(token) !== null
    ? true
    : inject(Router).createUrlTree(['/login']);
};
