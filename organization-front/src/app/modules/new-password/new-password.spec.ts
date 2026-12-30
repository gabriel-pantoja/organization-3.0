import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { NewPassword } from './new-password';

describe('NewPassword', () => {
  let fixture: ComponentFixture<NewPassword>;
  let page: HTMLElement;
  let api: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({ token: 'a.b.c' }) } },
        },
      ],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NewPassword);
    page = fixture.nativeElement;
    document.body.appendChild(page);
    await fixture.whenStable();
  });

  afterEach(() => {
    api.verify();
    page.remove();
  });

  const input = () => page.querySelector<HTMLInputElement>('#password')!;
  const button = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = () => page.querySelector('[role="status"]')!.textContent!.trim();
  const alert = () => page.querySelector('[role="alert"].new-password__error')!.textContent!.trim();

  // Sem `whenStable`: com a requisição aberta a tela ainda não está estável.
  function submit(value: string) {
    input().value = value;
    input().dispatchEvent(new Event('input'));
    button().click();
    TestBed.tick();
  }

  async function answer(status: number) {
    const request = api.expectOne('/api/auth/password');
    expect(request.request.body).toEqual({ token: 'a.b.c', password: '12345678' });
    request.flush(null, { status, statusText: 'Answer' });
    // O `whenStable` não espera o que a ação faz depois da resposta.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  it('shows the password rule before the user types', () => {
    expect(page.textContent).toContain('Use pelo menos 8 caracteres.');
  });

  it('rejects a short password and focuses the field', async () => {
    submit('1234567');
    await fixture.whenStable();

    expect(page.textContent).toContain('A senha precisa ter pelo menos 8 caracteres.');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input());
    expect(status()).toBe('');
  });

  it('saves the password with the token of the link', async () => {
    submit('12345678');
    expect(button().disabled).toBe(true);
    await answer(204);

    expect(status()).toBe('Senha salva. Agora você já pode entrar.');
    expect(button().disabled).toBe(true);
  });

  it('warns that the link no longer works', async () => {
    submit('12345678');
    await answer(400);

    expect(alert()).toBe('Este link é inválido, venceu ou já foi usado.');
    expect(status()).toBe('');
  });

  it('warns about any other failure', async () => {
    submit('12345678');
    await answer(500);

    expect(alert()).toBe('Não foi possível salvar a senha. Tente de novo.');
    expect(button().disabled).toBe(false);
  });
});
