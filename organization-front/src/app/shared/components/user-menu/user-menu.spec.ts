import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TEST_USER, signIn } from '../../../../testing/sign-in';
import { SessionService } from '../../../core/services/session';
import { UserMenu } from './user-menu';

describe('UserMenu', () => {
  let fixture: ComponentFixture<UserMenu>;
  let avatar: HTMLButtonElement;

  // O menu é desenhado numa camada sobre a página, fora do componente.
  const menu = () => document.querySelector('[role="menu"]');
  const options = () =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'));

  async function click(element: HTMLElement) {
    element.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    signIn();
    fixture = TestBed.createComponent(UserMenu);
    await fixture.whenStable();
    avatar = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('shows the initials and follows a name change', async () => {
    expect(avatar.textContent!.trim()).toBe('GP');

    TestBed.inject(SessionService)
      .updateProfile({ firstName: 'ana', lastName: 'souza' })
      .subscribe();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/users/me')
      .flush({ ...TEST_USER, firstName: 'ana', lastName: 'souza' });
    await fixture.whenStable();

    expect(avatar.textContent!.trim()).toBe('AS');
  });

  it('opens a menu with the profile link and the themes', async () => {
    expect(menu()).toBeNull();

    await click(avatar);

    expect(menu()!.querySelector('a')!.getAttribute('href')).toBe('/profile');
    expect(options().map((item) => item.textContent!.trim())).toEqual([
      'Sistema',
      'Claro',
      'Escuro',
    ]);
  });

  it('applies, remembers and marks the chosen theme', async () => {
    const checked = () =>
      options()
        .find((item) => item.getAttribute('aria-checked') === 'true')!
        .textContent!.trim();

    await click(avatar);
    expect(checked()).toBe('Sistema');

    await click(options()[2]);
    expect(document.documentElement.classList).toContain('dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    await click(avatar);
    expect(checked()).toBe('Escuro');

    await click(options()[0]);
    expect(document.documentElement.classList).not.toContain('dark');
    expect(localStorage.getItem('theme')).toBeNull();
  });
});
