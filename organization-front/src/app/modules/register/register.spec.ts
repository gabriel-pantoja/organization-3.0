import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Register } from './register';

type FieldId = 'firstName' | 'lastName' | 'email';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let page: HTMLElement;
  let api: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Register);
    page = fixture.nativeElement;
    document.body.appendChild(page);
    await fixture.whenStable();
  });

  afterEach(() => {
    api.verify();
    page.remove();
  });

  const input = (id: FieldId) => page.querySelector<HTMLInputElement>(`#${id}`)!;
  const button = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const status = () => page.querySelector('[role="status"]')!.textContent!.trim();
  const alert = () => page.querySelector('.register__error')!.textContent!.trim();

  async function type(id: FieldId, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  // Sem `whenStable`: com a requisição aberta a tela ainda não está estável.
  function submit() {
    button().click();
    TestBed.tick();
  }

  async function answer(status: number) {
    const request = api.expectOne('/api/auth/register');
    if (status < 400) request.flush({}, { status, statusText: 'Created' });
    else request.flush({}, { status, statusText: 'Error' });
    // O `whenStable` não espera o que a ação faz depois da resposta.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  /** Texto ligado ao campo por `aria-describedby`, como um leitor de tela o anuncia. */
  function errorOf(id: FieldId): string {
    const ids = input(id).getAttribute('aria-describedby')?.split(' ') ?? [];
    return ids.map((ref) => page.querySelector(`#${ref}`)?.textContent?.trim() ?? '').join('');
  }

  async function fill() {
    await type('firstName', 'Ana');
    await type('lastName', 'Souza');
    await type('email', 'ana@exemplo.com');
  }

  it('shows the labelled fields and the link back to login', () => {
    expect(page.querySelector('label[for="firstName"]')?.textContent).toContain('Nome');
    expect(page.querySelector('label[for="lastName"]')?.textContent).toContain('Sobrenome');
    expect(page.querySelector('label[for="email"]')?.textContent).toContain('E-mail');
    expect(page.querySelector('a[href="/login"]')).not.toBeNull();
  });

  it('on empty submit, explains every error and focuses the first field', async () => {
    submit();
    await fixture.whenStable();

    expect(errorOf('firstName')).toBe('Informe seu nome.');
    expect(errorOf('lastName')).toBe('Informe seu sobrenome.');
    expect(errorOf('email')).toBe('Informe seu e-mail.');
    expect(document.activeElement).toBe(input('firstName'));
    expect(status()).toBe('');
  });

  it('rejects a malformed e-mail and focuses it', async () => {
    await fill();
    await type('email', 'ana');
    submit();
    await fixture.whenStable();

    expect(errorOf('email')).toBe('Digite um e-mail válido, como nome@exemplo.com.');
    expect(document.activeElement).toBe(input('email'));
  });

  it('creates the account and blocks a second send until the data changes', async () => {
    await fill();
    submit();
    expect(button().disabled).toBe(true);
    await answer(201);

    expect(status()).toBe('Conta criada. Confira seu e-mail para definir a senha.');
    expect(button().disabled).toBe(true);

    await type('firstName', 'Bia');

    expect(status()).toBe('');
    expect(button().disabled).toBe(false);
  });

  it('says on the field that the e-mail already has an account', async () => {
    await fill();
    submit();
    await answer(409);

    expect(errorOf('email')).toBe('Este e-mail já está cadastrado.');
    expect(status()).toBe('');
    expect(alert()).toBe('');
  });

  it('warns about any other failure', async () => {
    await fill();
    submit();
    await answer(500);

    expect(alert()).toBe('Não foi possível criar a conta. Tente de novo.');
    expect(button().disabled).toBe(false);
  });
});
