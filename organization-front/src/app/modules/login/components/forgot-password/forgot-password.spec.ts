import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterResponse } from '../../../../../testing/after-response';
import { ForgotPassword } from './forgot-password';

describe('ForgotPassword', () => {
  let fixture: ComponentFixture<ForgotPassword>;
  let page: HTMLElement;
  let api: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ForgotPassword);
    page = fixture.nativeElement;
    document.body.appendChild(page);
    await fixture.whenStable();
  });

  afterEach(() => {
    api.verify();
    page.remove();
  });

  const input = () => page.querySelector<HTMLInputElement>('#recovery-email')!;
  const button = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = () => page.querySelector('[role="status"]')!.textContent!.trim();
  const alert = () =>
    page.querySelector('[role="alert"].forgot-password__error')!.textContent!.trim();

  async function type(value: string) {
    input().value = value;
    input().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  // Sem `whenStable` depois do clique: com a requisição aberta a tela não está estável.
  async function submit(value: string) {
    await type(value);
    button().click();
    TestBed.tick();
  }

  async function answer(status: number) {
    api.expectOne('/api/auth/password-links').flush(null, { status, statusText: 'Answer' });
    await afterResponse();
    await fixture.whenStable();
  }

  it('explains the error and focuses the field', async () => {
    await submit('');
    await fixture.whenStable();

    expect(page.textContent).toContain('Informe seu e-mail.');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input());
    expect(status()).toBe('');
  });

  it('rejects a malformed e-mail', async () => {
    await submit('ana');
    await fixture.whenStable();

    expect(page.textContent).toContain('Digite um e-mail válido');
    expect(status()).toBe('');
  });

  it('asks for the link without saying whether the account exists', async () => {
    await submit('ana@exemplo.com');
    expect(button().disabled).toBe(true);
    await answer(204);

    expect(status()).toContain('Se houver uma conta com este e-mail');
    expect(button().disabled).toBe(true);

    await type('bia@exemplo.com');

    expect(status()).toBe('');
    expect(button().disabled).toBe(false);
  });

  it('warns when the request fails', async () => {
    await submit('ana@exemplo.com');
    await answer(500);

    expect(alert()).toBe('Não foi possível pedir o link. Tente de novo.');
    expect(status()).toBe('');
    expect(button().disabled).toBe(false);
  });

  it('explains the request limit', async () => {
    await submit('ana@exemplo.com');
    await answer(429);

    expect(alert()).toContain('Muitas tentativas');
  });
});
