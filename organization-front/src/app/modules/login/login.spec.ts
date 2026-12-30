import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterResponse } from '../../../testing/after-response';
import { TEST_USER } from '../../../testing/sign-in';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(Login);
    page = fixture.nativeElement;
    document.body.appendChild(page);
    await fixture.whenStable();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    page.remove();
  });

  const input = (id: 'email' | 'password') => page.querySelector<HTMLInputElement>(`#${id}`)!;
  const failure = () => page.querySelector('[role="alert"].login__error')!.textContent!.trim();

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
    expect(page.querySelector('a[href="/register"]')).not.toBeNull();
  });

  it('opens the password recovery modal and closes it', async () => {
    const modal = () => document.querySelector('[role="dialog"]');
    const trigger = Array.from(page.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Esqueci a senha'),
    )!;
    expect(modal()).toBeNull();

    trigger.click();
    await fixture.whenStable();

    expect(modal()?.textContent).toContain('Recuperar senha');
    expect(modal()?.querySelector('#recovery-email')).not.toBeNull();
    expect(failure()).toBe('');

    const close = Array.from(modal()!.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Fechar'),
    )!;
    close.click();

    await vi.waitFor(() => expect(modal()).toBeNull());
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
    expect(failure()).toBe('');
  });

  it('focuses the password when it is the only invalid field', async () => {
    await type('email', 'gabriel@exemplo.com');
    await submit();

    expect(document.activeElement).toBe(input('password'));
  });

  it('validates when leaving a field', async () => {
    await type('email', 'ana');
    input('email').dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(errorOf('email')).toBe('Digite um e-mail válido, como nome@exemplo.com.');
  });

  // Sem `whenStable`: com a requisição aberta a tela ainda não está estável.
  async function send(password: string) {
    await type('email', 'gabriel@exemplo.com');
    await type('password', password);
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    TestBed.tick();
    return TestBed.inject(HttpTestingController).expectOne('/api/auth/login');
  }

  async function settle() {
    await afterResponse();
    await fixture.whenStable();
  }

  it('logs in with valid credentials and goes home', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const call = await send('senha-teste-123');
    call.flush(TEST_USER);
    await settle();

    expect(navigate).toHaveBeenCalledWith('/home');
    expect(failure()).toBe('');
  });

  it('shows a spinner on the button while the API has not answered', async () => {
    const button = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const spinner = () => button().querySelector('hlm-spinner');
    expect(spinner()).toBeNull();

    const call = await send('errada');
    TestBed.tick();

    expect(button().disabled).toBe(true);
    expect(button().getAttribute('aria-busy')).toBe('true');
    expect(spinner()?.getAttribute('aria-hidden')).toBe('true');
    expect(button().textContent?.trim()).toBe('Entrar');

    call.flush(null, { status: 401, statusText: 'Unauthorized' });
    await settle();

    expect(spinner()).toBeNull();
    expect(button().disabled).toBe(false);
  });

  it('explains wrong credentials and clears the message when the data changes', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    const call = await send('errada');
    call.flush(null, { status: 401, statusText: 'Unauthorized' });
    await settle();

    expect(failure()).toBe('E-mail ou senha incorretos.');
    expect(navigate).not.toHaveBeenCalled();

    await type('password', 'outra');

    expect(failure()).toBe('');
  });
});
