import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterResponse } from '../../../testing/after-response';
import { TEST_USER, signIn } from '../../../testing/sign-in';
import { SessionService } from '../../core/services/session';
import { Profile } from './profile';

describe('Profile', () => {
  let page: HTMLElement;
  let harness: RouterTestingHarness;

  const settle = () => harness.fixture.whenStable();
  const input = (id: string) => page.querySelector<HTMLInputElement>(`#${id}`)!;

  async function type(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await settle();
  }

  async function submit(label: string) {
    Array.from(page.querySelectorAll('button'))
      .find((button) => button.textContent!.trim() === label)!
      .click();
    await settle();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'profile', component: Profile }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    signIn();
    harness = await RouterTestingHarness.create('/profile');
    page = harness.routeNativeElement!;
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  // Sem `whenStable`: com a requisição aberta a tela ainda não está estável.
  function save() {
    Array.from(page.querySelectorAll('button'))
      .find((button) => button.textContent!.trim() === 'Salvar dados')!
      .click();
    TestBed.tick();
  }

  it('shows the current data, with the email read only', () => {
    expect(input('firstName').value).toBe('Gabriel');
    expect(input('lastName').value).toBe('Pantoja');
    expect(page.textContent).toContain(TEST_USER.email);
    expect(page.querySelector('input[type="email"]')).toBeNull();
  });

  it('saves the name through the API', async () => {
    await type('firstName', 'Ana');
    save();

    const call = TestBed.inject(HttpTestingController).expectOne('/api/users/me');
    expect(call.request.body).toEqual({ firstName: 'Ana', lastName: 'Pantoja' });
    call.flush({ ...TEST_USER, firstName: 'Ana' });
    await afterResponse();
    await settle();

    expect(page.textContent).toContain('Dados salvos.');
    expect(TestBed.inject(SessionService).user()?.firstName).toBe('Ana');

    await type('firstName', 'Bia');
    expect(page.textContent).not.toContain('Dados salvos.');
  });

  it('refuses a blank name', async () => {
    await type('firstName', '   ');
    await type('lastName', '');
    await submit('Salvar dados');

    expect(page.textContent).toContain('Informe seu nome.');
    expect(page.textContent).toContain('Informe seu sobrenome.');
    expect(TestBed.inject(SessionService).user()?.firstName).toBe('Gabriel');
  });

  it('warns when the name cannot be saved', async () => {
    await type('firstName', 'Ana');
    save();

    TestBed.inject(HttpTestingController)
      .expectOne('/api/users/me')
      .flush(null, { status: 500, statusText: 'Error' });
    await afterResponse();
    await settle();

    expect(page.textContent).toContain('Não foi possível salvar. Tente de novo.');
    expect(TestBed.inject(SessionService).user()?.firstName).toBe('Gabriel');
  });

  it('opens the password form in a modal', async () => {
    const modal = () => document.querySelector('[role="dialog"]');
    expect(page.querySelector('#currentPassword')).toBeNull();

    await submit('Alterar senha');

    expect(modal()!.querySelector('#currentPassword')).not.toBeNull();

    Array.from(modal()!.querySelectorAll('button'))
      .find((button) => button.textContent!.includes('Fechar'))!
      .click();

    await vi.waitFor(() => expect(modal()).toBeNull());
  });
});
