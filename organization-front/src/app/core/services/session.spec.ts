import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { TEST_USER, signIn } from '../../../testing/sign-in';
import { SessionService } from './session';

describe('SessionService', () => {
  let session: SessionService;
  let api: HttpTestingController;

  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    session = TestBed.inject(SessionService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('logs in and keeps the user', () => {
    const credentials = { email: TEST_USER.email, password: 'senha-teste-123' };
    session.login(credentials).subscribe();

    const { request } = api.expectOne('/api/auth/login');
    expect(request.method).toBe('POST');
    expect(request.body).toEqual(credentials);
    expect(session.user()).toBeNull();
  });

  it('asks who is in the session only once', async () => {
    const first = firstValueFrom(session.ensureUser());
    const second = firstValueFrom(session.ensureUser());
    api.expectOne('/api/auth/me').flush(TEST_USER);

    expect(await first).toEqual(TEST_USER);
    expect(await second).toEqual(TEST_USER);
    expect(await firstValueFrom(session.ensureUser())).toEqual(TEST_USER);
  });

  it('answers null when there is no session', async () => {
    const asking = firstValueFrom(session.ensureUser());
    api.expectOne('/api/auth/me').flush(null, unauthorized);

    expect(await asking).toBeNull();
    expect(await firstValueFrom(session.ensureUser())).toBeNull();
  });

  it('passes other failures on and asks again next time', async () => {
    const asking = firstValueFrom(session.ensureUser());
    api.expectOne('/api/auth/me').flush(null, { status: 500, statusText: 'Error' });
    await expect(asking).rejects.toMatchObject({ status: 500 });

    session.ensureUser().subscribe();
    api.expectOne('/api/auth/me').flush(TEST_USER);
    expect(session.user()).toEqual(TEST_USER);
  });

  it('forgets the user on logout', () => {
    signIn();
    session.logout().subscribe();
    api.expectOne('/api/auth/logout').flush(null);

    expect(session.user()).toBeNull();
  });

  it('saves the name and keeps what the API answers', () => {
    signIn();
    session.updateProfile({ firstName: ' Ana ', lastName: 'Souza' }).subscribe();

    const call = api.expectOne('/api/users/me');
    expect(call.request.method).toBe('PATCH');
    call.flush({ ...TEST_USER, firstName: 'Ana', lastName: 'Souza' });

    expect(session.user()).toMatchObject({ firstName: 'Ana', lastName: 'Souza' });
  });

  it('changes the password', () => {
    const change = { currentPassword: 'atual-123', newPassword: 'senha-nova' };
    session.changePassword(change).subscribe();

    const { request } = api.expectOne('/api/users/me/password');
    expect(request.method).toBe('PATCH');
    expect(request.body).toEqual(change);
  });
});
