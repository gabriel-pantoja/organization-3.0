import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, firstValueFrom, throwError } from 'rxjs';
import { provideFakeData } from '../../../testing/fake-data';
import type { Category } from '../../core/interfaces/category';
import { BillsService } from '../../core/services/bills';
import { CategoriesService } from '../../core/services/categories';
import { BillForm } from './bill-form';
describe('BillForm', () => {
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

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
    TestBed.configureTestingModule({
      providers: [
        provideFakeData(),
        provideRouter([
          { path: 'bills/new', component: BillForm },
          { path: 'bills/:id/edit', component: BillForm },
        ]),
      ],
    });
  });

  async function open(url: string) {
    harness = await RouterTestingHarness.create(url);
    page = harness.routeNativeElement!;
  }

  const list = async (month: string) => {
    const service = TestBed.inject(BillsService);
    return (await firstValueFrom(service.list({ month }, { page: 1, limit: 20 }))).items;
  };
  const save = () => click(button('Salvar'));

  it('explains the missing fields', async () => {
    await open('/bills/new');
    await save();

    expect(page.textContent).toContain('Informe a descrição.');
    expect(page.textContent).toContain('Informe o valor.');
    expect(page.textContent).toContain('Informe o vencimento.');
  });

  it('formats the amount as reais while typing', async () => {
    await open('/bills/new');
    const amount = () => page.querySelector<HTMLInputElement>('#amount')!.value;

    await type('#amount', '187000');
    expect(amount()).toBe('1.870,00');
    // Próxima tecla, sobre o texto já formatado.
    await type('#amount', `${amount()}5`);
    expect(amount()).toBe('18.700,05');
  });

  it('leaves the amount empty for zero or letters', async () => {
    await open('/bills/new');

    for (const value of ['0', 'abc']) {
      await type('#amount', value);
      await save();
      expect(page.querySelector<HTMLInputElement>('#amount')!.value).toBe('');
      expect(page.textContent).toContain('Informe o valor.');
    }
  });

  it('saves in cents and goes to the month of the bill', async () => {
    await open('/bills/new');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await type('#description', 'Luz');
    await type('#amount', '123450');
    await type('#dueDate', '2026-07-10');
    await type('#categoryId', '1');
    await save();

    expect((await list('2026-07')).at(-1)).toMatchObject({
      description: 'Luz',
      amountCents: 123450,
      categoryId: '1',
      paidAt: null,
    });
    expect(navigate).toHaveBeenCalledWith(['/bills'], { queryParams: { month: '2026-07' } });
  });

  it('keeps what was typed when saving fails', async () => {
    await open('/bills/new');
    vi.spyOn(TestBed.inject(BillsService), 'create').mockReturnValue(throwError(() => new Error()));
    await type('#description', 'Luz');
    await type('#amount', '10');
    await type('#dueDate', '2026-07-10');
    await save();

    expect(page.textContent).toContain('Não foi possível salvar.');
    expect(page.querySelector<HTMLInputElement>('#description')!.value).toBe('Luz');
  });

  it('rejects what the API would refuse', async () => {
    await open('/bills/new');
    await type('#description', '   ');
    await type('#amount', '99.999.999,00');
    await save();

    expect(page.textContent).toContain('Informe a descrição.');
    expect(page.textContent).toContain('O valor máximo é');
  });

  it('keeps the category when the categories arrive after the bill', async () => {
    const service = TestBed.inject(CategoriesService);
    const categories = await firstValueFrom(service.options());
    const late = new Subject<Category[]>();
    vi.spyOn(service, 'options').mockReturnValue(late);

    // Sem esperar a estabilidade: a tela ainda está carregando.
    const opening = RouterTestingHarness.create('/bills/2/edit');
    await vi.waitFor(() => expect(late.observed).toBe(true));
    expect(document.querySelector('#description')).toBeNull();
    late.next(categories);
    late.complete();
    harness = await opening;
    await settle();
    page = harness.routeNativeElement!;

    expect(page.querySelector<HTMLSelectElement>('#categoryId')!.value).toBe('1');
  });

  it('says when the bill does not exist', async () => {
    await open('/bills/999/edit');

    expect(page.textContent).toContain('Conta não encontrada.');
    expect(page.querySelector('form')).toBeNull();
  });

  it('tries again after failing to load', async () => {
    const get = vi
      .spyOn(TestBed.inject(BillsService), 'get')
      .mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
    await open('/bills/2/edit');
    expect(page.textContent).toContain('Não foi possível carregar o formulário.');
    get.mockRestore();

    await click(button('Tentar de novo'));

    expect(page.querySelector<HTMLInputElement>('#description')!.value).toBe('Internet');
  });

  it('fills the form when editing and updates the same bill', async () => {
    await open('/bills/2/edit');
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    expect(page.querySelector<HTMLInputElement>('#amount')!.value).toBe('99,90');
    expect(page.querySelector<HTMLSelectElement>('#categoryId')!.value).toBe('1');

    await type('#description', 'Fibra');
    await save();

    const bills = await list('2026-06');
    expect(bills).toHaveLength(3);
    expect(bills[1].description).toBe('Fibra');
  });
});
