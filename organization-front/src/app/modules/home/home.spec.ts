import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { provideFakeData } from '../../../testing/fake-data';
import { signIn } from '../../../testing/sign-in';
import { addMonths } from '../../core/services/calendar';
import { SummaryService } from '../../core/services/summary';
import { Home } from './home';

describe('Home', () => {
  // Meio-dia de 15/01 em São Paulo: os meses anteriores caem no ano passado.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-15T15:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function render(service?: Partial<SummaryService>): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideFakeData(),
        ...(service ? [{ provide: SummaryService, useValue: service }] : []),
      ],
    });
    signIn();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  const text = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const texts = (page: Element, selector: string) =>
    [...page.querySelectorAll(selector)].map((item) => text(item));

  it('greets the user and shows the totals of the month', async () => {
    const page = await render();

    expect(page.textContent).toContain('Olá, Gabriel');
    expect(texts(page, 'app-summary-card')).toEqual([
      'Total do mêsR$ 2.249,90',
      'PagoR$ 650,00',
      'A vencerR$ 99,90',
      'AtrasadoR$ 1.500,00',
    ]);
  });

  it('charts the last six months, across the year change', async () => {
    const page = await render();

    expect(texts(page, '.monthly-chart__values li')).toEqual([
      'ago: R$ 1.980,00',
      'set: R$ 2.315,00',
      'out: R$ 1.873,00',
      'nov: R$ 2.549,00',
      'dez: R$ 2.199,90',
      'jan: R$ 2.249,90',
    ]);
    expect(page.querySelectorAll('tanstack-chart svg').length).toBe(2);
  });

  it('lists overdue bills and the next due dates, including next month', async () => {
    const page = await render();
    const sections = page.querySelectorAll('.home__section');

    expect(texts(sections[0], '.home__description')).toEqual(['Aluguel']);
    expect(texts(sections[1], '.home__description')).toEqual(['Internet', 'Seguro do carro']);
  });

  it('counts the overdue bills and links to the ones it does not show', async () => {
    const summary = {
      month: '2027-01',
      totalCents: 0,
      totals: { paid: 0, pending: 0, overdue: 0 },
      history: [],
      overdue: [
        {
          id: '1',
          description: 'Luz',
          amountCents: 100,
          dueDate: '2026-11-05',
          categoryId: null,
          paidAt: null,
          paidTime: null,
          paymentMethod: null,
          bank: null,
        },
      ],
      overdueCount: 12,
      upcoming: [],
    };
    const page = await render({ get: () => of(summary) });

    expect(text(page.querySelector('#home-overdue'))).toBe('Contas atrasadas (12)');
    expect(page.querySelector('.home__more')?.getAttribute('href')).toBe(
      '/bills?month=2026-11&status=overdue',
    );
  });

  it('handles a month without bills', async () => {
    const month = '2027-01';
    const empty = {
      month,
      totalCents: 0,
      totals: { paid: 0, pending: 0, overdue: 0 },
      history: Array.from({ length: 6 }, (_, index) => ({
        month: addMonths(month, index - 5),
        cents: 0,
      })),
      overdue: [],
      overdueCount: 0,
      upcoming: [],
    };
    const page = await render({ get: () => of(empty) });

    expect(page.textContent).toContain('Nenhuma conta neste mês.');
    expect(page.textContent).toContain('Nenhuma conta nos últimos 6 meses.');
    expect(page.textContent).toContain('Nenhum vencimento pela frente.');
    expect(page.textContent).not.toContain('Contas atrasadas');
  });

  it('warns when the summary cannot be loaded', async () => {
    const page = await render({ get: () => throwError(() => new Error('offline')) });

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível');
  });
});
