import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideFakeData } from '../testing/fake-data';
import { TEST_USER, signIn } from '../testing/sign-in';
import { routes } from './app.routes';

describe('app routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideFakeData(),
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  /** Abre o endereço respondendo à pergunta "quem está na sessão?", feita pelo guard. */
  async function openAs(url: string, user: typeof TEST_USER | null) {
    const api = TestBed.inject(HttpTestingController);
    const opening = RouterTestingHarness.create(url);
    const request = await vi.waitFor(() => api.expectOne('/api/auth/me'));
    if (user) request.flush(user);
    else request.flush(null, { status: 401, statusText: 'Unauthorized' });
    return opening;
  }

  const heading = (harness: RouterTestingHarness) =>
    harness.routeNativeElement?.querySelector('h1')?.textContent;

  it('shows the register screen at /register', async () => {
    const harness = await openAs('/register', null);

    expect(TestBed.inject(Router).url).toBe('/register');
    expect(heading(harness)).toContain('Criar conta');
  });

  it('shows the new password screen when the link has a token', async () => {
    const token = `header.${btoa('{"sub":1}')}.signature`;
    const harness = await RouterTestingHarness.create(`/new-password?token=${token}`);

    expect(heading(harness)).toContain('Nova senha');
  });

  it('keeps a session found by the API after a reload', async () => {
    await openAs('/home', TEST_USER);

    expect(TestBed.inject(Router).url).toBe('/home');
  });

  for (const url of ['/', '/login', '/register', '/home']) {
    it(`with a session, shows home at ${url}`, async () => {
      signIn();

      await RouterTestingHarness.create(url);

      expect(TestBed.inject(Router).url).toBe('/home');
    });
  }

  const screens = {
    '/bills': 'Contas',
    '/bills/new': 'Cadastrar débito',
    '/bills/1/edit': 'Editar débito',
    '/categories': 'Categorias',
    '/profile': 'Meu perfil',
  };

  for (const [url, title] of Object.entries(screens)) {
    it(`with a session, shows "${title}" at ${url}`, async () => {
      signIn();

      const harness = await RouterTestingHarness.create(url);

      expect(heading(harness)).toContain(title);
    });
  }

  for (const url of [
    '/bills',
    '/bills/new',
    '/categories',
    '/home',
    '/profile',
    '/new-password',
    '/new-password?token=abc',
    '/',
    '/login',
    '/nao-existe',
  ]) {
    it(`shows the login screen at ${url}`, async () => {
      const harness = await openAs(url, null);

      expect(TestBed.inject(Router).url).toBe('/login');
      expect(heading(harness)).toContain('Entrar');
    });
  }
});
