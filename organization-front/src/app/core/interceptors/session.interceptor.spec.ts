import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { signIn } from '../../../testing/sign-in';
import { SessionService } from '../services/session';
import { sessionInterceptor } from './session.interceptor';

describe('sessionInterceptor', () => {
  let http: HttpClient;
  let api: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([sessionInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => api.verify());

  const get = (url: string) => firstValueFrom(http.get(url));

  it('renews the session and repeats the request', async () => {
    const bills = get('/api/bills');
    api.expectOne('/api/bills').flush(null, unauthorized);
    api.expectOne('/api/auth/refresh').flush(null);
    api.expectOne('/api/bills').flush(['conta']);

    expect(await bills).toEqual(['conta']);
  });

  it('renews only once for requests that fail together', async () => {
    const bills = get('/api/bills');
    const categories = get('/api/categories');
    api.expectOne('/api/bills').flush(null, unauthorized);
    api.expectOne('/api/categories').flush(null, unauthorized);

    api.expectOne('/api/auth/refresh').flush(null);
    api.expectOne('/api/bills').flush([]);
    api.expectOne('/api/categories').flush([]);

    await Promise.all([bills, categories]);
  });

  it('renews for /api/auth/me, so a reload keeps the session', () => {
    get('/api/auth/me');
    api.expectOne('/api/auth/me').flush(null, unauthorized);
    api.expectOne('/api/auth/refresh').flush(null);
    api.expectOne('/api/auth/me').flush({});
  });

  it('goes to login when a signed in session cannot be renewed', async () => {
    signIn();
    const bills = get('/api/bills');
    api.expectOne('/api/bills').flush(null, unauthorized);
    api.expectOne('/api/auth/refresh').flush(null, unauthorized);

    await expect(bills).rejects.toMatchObject({ status: 401 });
    expect(TestBed.inject(SessionService).user()).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('does not redirect a visitor', async () => {
    const me = get('/api/auth/me');
    api.expectOne('/api/auth/me').flush(null, unauthorized);
    api.expectOne('/api/auth/refresh').flush(null, unauthorized);

    await expect(me).rejects.toMatchObject({ status: 401 });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('keeps the session when the renewal fails for another reason', async () => {
    signIn();
    const bills = get('/api/bills');
    api.expectOne('/api/bills').flush(null, unauthorized);
    api.expectOne('/api/auth/refresh').flush(null, { status: 429, statusText: 'Too Many' });

    await expect(bills).rejects.toMatchObject({ status: 429 });
    expect(TestBed.inject(SessionService).user()).not.toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not renew after a refused login', async () => {
    const login = firstValueFrom(http.post('/api/auth/login', {}));
    api.expectOne('/api/auth/login').flush(null, unauthorized);

    await expect(login).rejects.toMatchObject({ status: 401 });
  });
});
