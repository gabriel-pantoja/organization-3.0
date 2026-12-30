import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withViewTransitions } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { skipUnwantedTransition } from './view-transition';

@Component({ template: '' })
class Screen {}

describe('skipUnwantedTransition', () => {
  const skipTransition = vi.fn();
  /** O jsdom não tem View Transitions: imita o navegador, só com o que o router usa. */
  const startViewTransition = vi.fn((update: () => Promise<void>) => {
    const done = Promise.resolve().then(update);
    return { ready: done, finished: done, updateCallbackDone: done, skipTransition };
  });

  async function navigate(to: string, reducedMotion = false): Promise<void> {
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
    Object.assign(document, { startViewTransition });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'bills', component: Screen },
            { path: 'home', component: Screen },
          ],
          withViewTransitions({ onViewTransitionCreated: skipUnwantedTransition }),
        ),
      ],
    });
    await RouterTestingHarness.create('/bills');
    startViewTransition.mockClear();
    skipTransition.mockClear();

    await TestBed.inject(Router).navigateByUrl(to);
  }

  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    vi.unstubAllGlobals();
  });

  it('anima a troca de tela', async () => {
    await navigate('/home');

    expect(startViewTransition).toHaveBeenCalled();
    expect(skipTransition).not.toHaveBeenCalled();
  });

  it('não anima quando só os query params mudam', async () => {
    await navigate('/bills?month=2027-01');

    expect(skipTransition).toHaveBeenCalled();
  });

  it('não anima com movimento reduzido', async () => {
    await navigate('/home', true);

    expect(skipTransition).toHaveBeenCalled();
  });
});
