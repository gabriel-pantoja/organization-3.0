import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AccountService } from './account';

describe('AccountService', () => {
  let service: AccountService;
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AccountService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('creates the account', () => {
    const account = { firstName: 'Ana', lastName: 'Souza', email: 'ana@exemplo.com' };
    service.register(account).subscribe();

    const { request } = api.expectOne('/api/auth/register');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual(account);
  });

  it('asks for a password link', () => {
    service.requestPasswordLink('ana@exemplo.com').subscribe();

    const { request } = api.expectOne('/api/auth/password-links');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual({ email: 'ana@exemplo.com' });
  });

  it('sets the password with the token of the link', () => {
    service.setPassword('a.b.c', '12345678').subscribe();

    const { request } = api.expectOne('/api/auth/password');
    expect(request.method).toBe('PUT');
    expect(request.body).toEqual({ token: 'a.b.c', password: '12345678' });
  });
});
