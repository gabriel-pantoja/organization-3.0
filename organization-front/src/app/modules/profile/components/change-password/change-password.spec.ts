import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterResponse } from '../../../../../testing/after-response';
import { signIn } from '../../../../../testing/sign-in';
import { ChangePassword } from './change-password';

describe('ChangePassword', () => {
  let fixture: ComponentFixture<ChangePassword>;
  let page: HTMLElement;

  const settle = () => fixture.whenStable();
  const input = (id: string) => page.querySelector<HTMLInputElement>(`#${id}`)!;

  async function type(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await settle();
  }

  async function changePassword(current: string, password: string, confirmation = password) {
    await type('currentPassword', current);
    await type('newPassword', password);
    await type('confirmation', confirmation);
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    TestBed.tick();
  }

  async function answer(status: number) {
    TestBed.inject(HttpTestingController)
      .expectOne('/api/users/me/password')
      .flush(null, { status, statusText: 'Answer' });
    await afterResponse();
    await settle();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    signIn();
    fixture = TestBed.createComponent(ChangePassword);
    page = fixture.nativeElement;
    await settle();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('refuses a short or unrepeated new password', async () => {
    await changePassword('atual-123', 'curta', 'outra');
    await settle();

    expect(page.textContent).toContain('A senha precisa ter pelo menos 8 caracteres.');
    expect(page.textContent).toContain('As senhas não são iguais.');
    expect(page.textContent).not.toContain('Senha alterada.');
  });

  it('explains a wrong current password', async () => {
    await changePassword('errada', 'senha-nova');
    await answer(400);

    expect(page.textContent).toContain('Senha atual incorreta.');
  });

  it('changes the password and clears the fields', async () => {
    await changePassword('atual-123', 'senha-nova');
    await answer(204);

    expect(page.textContent).toContain('Senha alterada.');
    expect(input('currentPassword').value).toBe('');
    expect(input('newPassword').value).toBe('');
    expect(input('confirmation').value).toBe('');
    expect(page.textContent).not.toContain('Informe a senha nova.');
  });
});
