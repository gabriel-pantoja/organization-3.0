import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Login);
    page = fixture.nativeElement;
    document.body.appendChild(page);
    await fixture.whenStable();
  });

  afterEach(() => page.remove());

  const input = (id: 'email' | 'password') => page.querySelector<HTMLInputElement>(`#${id}`)!;
  const status = () => page.querySelector('[role="status"]')!.textContent!.trim();

  async function type(id: 'email' | 'password', value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  }

  /** Texto ligado ao campo por `aria-describedby`, como um leitor de tela o anuncia. */
  function errorOf(id: 'email' | 'password'): string {
    const ids = input(id).getAttribute('aria-describedby')?.split(' ') ?? [];
    return ids.map((ref) => page.querySelector(`#${ref}`)?.textContent?.trim() ?? '').join('');
  }

  it('shows labelled fields and the links to the other access screens', () => {
    expect(page.querySelector('label[for="email"]')?.textContent).toContain('E-mail');
    expect(page.querySelector('label[for="password"]')?.textContent).toContain('Senha');
    expect(page.querySelector('a[href="/forgot-password"]')).not.toBeNull();
    expect(page.querySelector('a[href="/register"]')).not.toBeNull();
  });

  it('shows no error before the user interacts', () => {
    expect(input('email').getAttribute('aria-invalid')).not.toBe('true');
    expect(page.textContent).not.toContain('Informe');
  });

  it('on empty submit, explains both errors and focuses the first field', async () => {
    await submit();

    expect(errorOf('email')).toBe('Informe seu e-mail.');
    expect(errorOf('password')).toBe('Informe sua senha.');
    expect(input('email').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input('email'));
    expect(status()).toBe('');
  });

  it('focuses the password when it is the only invalid field', async () => {
    await type('email', 'ana@exemplo.com');
    await submit();

    expect(document.activeElement).toBe(input('password'));
  });

  it('validates when leaving a field', async () => {
    await type('email', 'ana');
    input('email').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(errorOf('email')).toBe('Digite um e-mail válido, como nome@exemplo.com.');
  });

  it('accepts valid data without errors and keeps what was typed', async () => {
    await type('email', 'ana@exemplo.com');
    await type('password', 'segredo');
    await submit();

    expect(status()).toContain('Dados válidos');
    expect(input('email').getAttribute('aria-invalid')).not.toBe('true');
    expect(input('password').value).toBe('segredo');
  });

  it('clears the notice when the data changes', async () => {
    await type('email', 'ana@exemplo.com');
    await type('password', 'segredo');
    await submit();
    await type('password', 'outra');

    expect(status()).toBe('');
  });
});
