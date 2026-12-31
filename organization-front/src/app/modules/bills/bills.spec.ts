import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject, throwError } from 'rxjs';
import type { FakeBillsService } from '../../../testing/fake-bills';
import { provideFakeData } from '../../../testing/fake-data';
import type { Bill } from '../../core/interfaces/bill';
import type { Page } from '../../core/interfaces/page';
import { BillsService } from '../../core/services/bills';
import { Bills } from './bills';
describe('Bills', () => {
  let page: HTMLElement;
  let harness: RouterTestingHarness;

  const settle = () => harness.fixture.whenStable();
  const button = (name: string, root: ParentNode = page) =>
    Array.from(root.querySelectorAll('button')).find(
      (item) => (item.getAttribute('aria-label') ?? item.textContent!.trim()) === name,
    )!;

  async function click(element: HTMLElement) {
    element.click();
    await settle();
  }

  async function type(selector: string, value: string) {
    const field = page.querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    // O navegador dispara os dois, também no select.
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('change'));
    await settle();
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'bills', component: Bills },
          { path: 'outra', children: [] },
        ]),
        provideFakeData(),
      ],
    });
    harness = await RouterTestingHarness.create('/bills');
    page = harness.routeNativeElement!;
  });

  const rows = () =>
    Array.from(page.querySelectorAll('.bills__description'), (item) => item.textContent!.trim());

  it('says when the list cannot be loaded', async () => {
    vi.spyOn(TestBed.inject(BillsService), 'list').mockReturnValue(throwError(() => new Error()));

    await click(button('Próximo mês'));

    expect(page.textContent).toContain('Não foi possível carregar as contas.');
  });

  it('lists the month with overdue first, then pending, then paid', () => {
    expect(rows()).toEqual(['Aluguel', 'Internet', 'Mercado']);
    expect(page.textContent).toContain('junho de 2026');
    expect(page.textContent).toContain('05/06/2026');
    expect(page.textContent).toContain('1.500,00');
    expect(page.textContent).toContain('Atrasada');
  });

  it('filters by status and by category', async () => {
    await type('.bills__filter:nth-child(1) select', 'paid');
    expect(rows()).toEqual(['Mercado']);

    await type('.bills__filter:nth-child(1) select', '');
    await type('.bills__filter:nth-child(2) select', '1');
    expect(rows()).toEqual(['Aluguel', 'Internet']);
  });

  it('changes the month', async () => {
    await click(button('Próximo mês'));

    expect(page.textContent).toContain('julho de 2026');
    expect(rows()).toEqual(['Seguro do carro']);

    await click(button('Próximo mês'));
    expect(page.textContent).toContain('Nenhuma conta encontrada');
  });

  const paymentModal = () => document.querySelector<HTMLElement>('[role="dialog"]');

  async function choose(id: string, value: string) {
    const field = paymentModal()!.querySelector<HTMLInputElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('change'));
    await settle();
  }

  const field = (id: string) => paymentModal()!.querySelector<HTMLInputElement>(`#${id}`)!.value;
  const confirm = () => click(button('Confirmar pagamento', paymentModal()!));

  it('asks for the payment data, starting with the current moment', async () => {
    await click(button('Marcar como paga: Aluguel'));

    // 12h em UTC são 9h em São Paulo.
    expect(field('date')).toBe('2026-06-15');
    expect(field('time')).toBe('09:00');

    await confirm();

    expect(paymentModal()!.textContent).toContain('Escolha a forma de pagamento.');
    expect(paymentModal()!.textContent).toContain('Escolha o banco.');
    expect(rows()).toEqual(['Aluguel', 'Internet', 'Mercado']);
  });

  it('refuses a payment date in the future', async () => {
    await click(button('Marcar como paga: Aluguel'));
    await choose('date', '2026-06-16');
    await confirm();

    expect(paymentModal()!.textContent).toContain('A data não pode ser futura.');
  });

  it('marks as paid with the payment data and unmarks', async () => {
    await click(button('Marcar como paga: Aluguel'));
    await choose('date', '2026-06-10');
    await choose('time', '14:30');
    await choose('method', 'pix');
    await choose('bank', 'nubank');
    await confirm();

    expect(rows()).toEqual(['Internet', 'Aluguel', 'Mercado']);
    expect(page.textContent!.replace(/\s+/g, ' ')).toContain(
      'Paga em 10/06/2026 às 14:30 · PIX · Nubank',
    );
    await vi.waitFor(() => expect(paymentModal()).toBeNull());

    await click(button('Desmarcar Aluguel'));

    expect(rows()).toEqual(['Aluguel', 'Internet', 'Mercado']);
    expect(page.textContent).not.toContain('Nubank');
  });

  it('keeps the modal open when the payment cannot be saved', async () => {
    vi.spyOn(TestBed.inject(BillsService), 'setPayment').mockReturnValue(
      throwError(() => new Error()),
    );
    await click(button('Marcar como paga: Aluguel'));
    await choose('method', 'ted');
    await choose('bank', 'itau');
    await confirm();

    expect(paymentModal()!.textContent).toContain('Não foi possível salvar.');
    expect(field('bank')).toBe('itau');
  });

  it('does not pay when the modal is closed', async () => {
    await click(button('Marcar como paga: Aluguel'));
    await click(
      Array.from(paymentModal()!.querySelectorAll('button')).find((item) =>
        item.textContent!.includes('Fechar'),
      )!,
    );

    await vi.waitFor(() => expect(paymentModal()).toBeNull());
    expect(rows()).toEqual(['Aluguel', 'Internet', 'Mercado']);
  });

  it('deletes only after confirmation', async () => {
    const modal = () => document.querySelector('[role="alertdialog"]')!;

    await click(button('Excluir Aluguel'));
    expect(rows()).toContain('Aluguel');

    await click(button('Excluir', modal()));

    expect(rows()).toEqual(['Internet', 'Mercado']);
    await vi.waitFor(() => expect(modal()).toBeNull());
  });

  it('offers to clear the filters when they hide every bill', async () => {
    await type('.bills__filter:nth-child(2) select', '5');
    expect(page.textContent).toContain('Nenhuma conta com esses filtros.');

    await click(button('Limpar filtros'));

    expect(rows()).toEqual(['Aluguel', 'Internet', 'Mercado']);
    const selects = page.querySelectorAll<HTMLSelectElement>('.bills__filter select');
    expect([...selects].map((select) => select.value)).toEqual(['', '']);
  });

  it('keeps the month in the address', async () => {
    await click(button('Próximo mês'));

    expect(TestBed.inject(Router).url).toBe('/bills?month=2026-07');
  });

  it('shows that it is loading instead of saying the month is empty', async () => {
    vi.spyOn(TestBed.inject(BillsService), 'list').mockReturnValue(new Subject<Page<Bill>>());

    // A lista nunca chega: a tela não fica estável, então não espere por isso.
    button('Próximo mês').click();

    await vi.waitFor(() => expect(page.textContent).toContain('Carregando'));
    expect(page.textContent).not.toContain('Nenhuma conta');
  });

  /** Julho com 46 contas: as 45 incluídas e o seguro, que vence antes. */
  async function openCrowdedMonth() {
    (TestBed.inject(BillsService) as unknown as FakeBillsService).addMany('2026-07', 45);
    await click(button('Próximo mês'));
  }

  const count = () => page.querySelector('.infinite-list__count')!.textContent!.trim();

  it('loads twenty at a time, until the end of the list', async () => {
    await openCrowdedMonth();
    expect(rows()).toHaveLength(20);
    expect(count()).toBe('Mostrando 20 de 46');

    await click(button('Carregar mais'));
    await click(button('Carregar mais'));

    expect(rows()).toHaveLength(46);
    expect(new Set(rows()).size).toBe(46);
    expect(button('Carregar mais')).toBeUndefined();
  });

  it('keeps the loaded pages after deleting a bill', async () => {
    await openCrowdedMonth();
    await click(button('Carregar mais'));

    await click(button('Excluir Seguro do carro'));
    await click(button('Excluir', document.querySelector('[role="alertdialog"]')!));

    // A de número 40 entra no lugar: nada é pulado.
    expect(rows()).toHaveLength(40);
    expect(rows()).toContain('Conta 40');
    expect(count()).toBe('Mostrando 40 de 45');
    await vi.waitFor(() => expect(document.querySelector('[role="alertdialog"]')).toBeNull());
  });

  it('keeps what is shown when the next page fails, and tries again', async () => {
    await openCrowdedMonth();
    const list = vi
      .spyOn(TestBed.inject(BillsService), 'list')
      .mockReturnValue(throwError(() => new Error()));

    await click(button('Carregar mais'));

    expect(page.textContent).toContain('Não foi possível carregar mais itens.');
    expect(rows()).toHaveLength(20);
    list.mockRestore();

    await click(button('Carregar mais'));

    expect(rows()).toHaveLength(40);
    expect(page.textContent).not.toContain('Não foi possível carregar mais itens.');
  });

  it('starts with the status of the address', async () => {
    await harness.navigateByUrl('/outra');
    await harness.navigateByUrl('/bills?status=paid');
    page = harness.routeNativeElement!;

    expect(rows()).toEqual(['Mercado']);
  });

  it('tries again after failing to load', async () => {
    const list = vi
      .spyOn(TestBed.inject(BillsService), 'list')
      .mockReturnValue(throwError(() => new Error()));
    await click(button('Próximo mês'));
    list.mockRestore();

    await click(button('Tentar de novo'));

    expect(rows()).toEqual(['Seguro do carro']);
  });
});
