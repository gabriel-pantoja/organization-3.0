import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

@Component({ template: '<h1>Tela lenta</h1>' })
class SlowScreen {}

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(App);
    page = fixture.nativeElement;
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  const opening = () => page.querySelector('.app__opening[role="status"]');
  const progress = () => page.querySelector('.app__progress[role="status"]');

  /** Abre a primeira tela, respondendo à pergunta do guard só quando o teste mandar. */
  async function start() {
    TestBed.inject(Router).initialNavigation();
    const api = TestBed.inject(HttpTestingController);
    return vi.waitFor(() => api.expectOne('/api/auth/me'));
  }

  async function open() {
    const request = await start();
    request.flush(null, { status: 401, statusText: 'Unauthorized' });
    await vi.waitFor(() => expect(page.textContent).toContain('Entrar'));
    await fixture.whenStable();
  }

  it('says it is loading while the API has not said who is in the session', async () => {
    const request = await start();
    TestBed.tick();

    expect(opening()?.textContent).toContain('Carregando');
    expect(progress()).toBeNull();

    request.flush(null, { status: 401, statusText: 'Unauthorized' });
    await vi.waitFor(() => expect(page.querySelector('h1')?.textContent).toContain('Entrar'));
    await fixture.whenStable();

    expect(opening()).toBeNull();
    expect(progress()).toBeNull();
  });

  it('shows a progress bar, keeping the current screen, while the next one is waiting', async () => {
    await open();
    const router = TestBed.inject(Router);
    let release!: (allowed: boolean) => void;
    const waiting = new Promise<boolean>((resolve) => (release = resolve));
    router.resetConfig([{ path: 'slow', component: SlowScreen, canActivate: [() => waiting] }]);

    const navigation = router.navigateByUrl('/slow');
    TestBed.tick();

    expect(progress()?.textContent).toContain('Carregando');
    expect(opening()).toBeNull();
    expect(page.textContent).toContain('Entrar');

    release(true);
    await navigation;
    await fixture.whenStable();

    expect(progress()).toBeNull();
    expect(page.textContent).toContain('Tela lenta');
  });
});
