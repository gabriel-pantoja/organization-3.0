import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { User } from '../app/core/interfaces/user';
import { SessionService } from '../app/core/services/session';

export const TEST_USER: User = {
  id: '1',
  firstName: 'Gabriel',
  lastName: 'Pantoja',
  email: 'gabriel@exemplo.com',
};

/** Abre uma sessão no teste. Exige `provideHttpClient()` e `provideHttpClientTesting()`. */
export function signIn(user: User = TEST_USER): void {
  TestBed.inject(SessionService)
    .login({ email: user.email, password: 'senha-teste-123' })
    .subscribe();
  TestBed.inject(HttpTestingController).expectOne('/api/auth/login').flush(user);
}
