import { TestBed } from '@angular/core/testing';
import { PasswordTokenService } from './password-token';

/** Monta um JWT de teste, com assinatura falsa. */
const jwt = (payload: unknown) =>
  `header.${btoa(JSON.stringify(payload)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.signature`;

describe('PasswordTokenService', () => {
  let service: PasswordTokenService;

  beforeEach(() => (service = TestBed.inject(PasswordTokenService)));

  it('reads the user id from the token', () => {
    expect(service.decode(jwt({ sub: 42 }))).toEqual({ userId: '42' });
    expect(service.decode(jwt({ sub: 'abc', exp: Date.now() / 1000 + 60 }))).toEqual({
      userId: 'abc',
    });
  });

  it('rejects a missing, malformed, anonymous or expired token', () => {
    const invalid = [null, '', 'abc', 'a.%%%.c', jwt(null), jwt({}), jwt({ sub: 1, exp: 1 })];

    for (const token of invalid) {
      expect(service.decode(token)).toBeNull();
    }
  });
});
