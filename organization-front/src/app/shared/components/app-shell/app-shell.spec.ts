import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideFakeData } from '../../../../testing/fake-data';
import { signIn } from '../../../../testing/sign-in';
import { routes } from '../../../app.routes';

describe('AppShell', () => {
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

  it('"Ir para o conteúdo" moves the focus past the menu, keeping the address', async () => {
    signIn();
    await RouterTestingHarness.create('/home');

    const skip = document.querySelector<HTMLAnchorElement>('.skip-link');
    skip?.click();

    expect(document.activeElement?.id).toBe('shell-content');
    expect(TestBed.inject(Router).url).toBe('/home');
  });
});
