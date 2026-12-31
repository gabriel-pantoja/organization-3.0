import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom, throwError } from 'rxjs';
import { provideFakeData } from '../../../testing/fake-data';
import { CategoriesService } from '../../core/services/categories';
import { Categories } from './categories';
describe('Categories', () => {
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

  afterEach(() => harness.fixture.nativeElement.remove());

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideFakeData(),
        provideRouter([
          { path: 'categories', component: Categories },
          { path: 'outra', children: [] },
        ]),
      ],
    });
    harness = await RouterTestingHarness.create('/categories');
    page = harness.routeNativeElement!;
    // O foco só existe em elementos que estão no documento.
    document.body.appendChild(harness.fixture.nativeElement);
  });

  /** Sai e volta à tela, para ela carregar de novo. */
  async function openAgain() {
    await harness.navigateByUrl('/outra');
    await harness.navigateByUrl('/categories');
    page = harness.routeNativeElement!;
    return harness;
  }

  const names = () =>
    Array.from(page.querySelectorAll('.categories__name'), (item) => item.textContent!.trim());

  it('creates a category and clears the field', async () => {
    await type('#new-category', 'Escola');
    await click(button('Criar'));

    expect(names()).toContain('Escola');
    expect(page.querySelector<HTMLInputElement>('#new-category')!.value).toBe('');
    expect(page.textContent).not.toContain('Informe o nome');
  });

  it('refuses a repeated name', async () => {
    await type('#new-category', 'moradia');
    await click(button('Criar'));

    expect(page.textContent).toContain('Já existe uma categoria com esse nome.');
  });

  it('renames a category', async () => {
    await click(button('Renomear Lazer'));
    await type('#rename-category', 'Passeios');
    await click(button('Salvar'));

    expect(names()).toContain('Passeios');
    expect(names()).not.toContain('Lazer');
  });

  it('deletes after confirmation', async () => {
    await click(button('Excluir Lazer'));
    const modal = () => document.querySelector('[role="alertdialog"]');
    expect(modal()!.textContent).toContain('continuam, sem categoria');

    await click(button('Excluir', modal()!));

    expect(names()).not.toContain('Lazer');
    await vi.waitFor(() => expect(modal()).toBeNull());
    expect(document.activeElement?.id).toBe('new-category');
  });

  it('moves the focus to the field when renaming and back when cancelling', async () => {
    await click(button('Renomear Lazer'));
    expect(document.activeElement?.id).toBe('rename-category');

    await click(button('Cancelar'));

    expect(document.activeElement).toBe(button('Renomear Lazer'));
  });

  it('refuses a blank name and focuses the field', async () => {
    await type('#new-category', '   ');
    await click(button('Criar'));

    expect(page.textContent).toContain('Informe o nome da categoria.');
    expect(document.activeElement?.id).toBe('new-category');
    expect(names()).toHaveLength(6);
  });

  it('treats accents as the same name', async () => {
    await type('#new-category', 'saude');
    await click(button('Criar'));

    expect(page.textContent).toContain('Já existe uma categoria com esse nome.');
  });

  async function addCategories(count: number) {
    const service = TestBed.inject(CategoriesService);
    for (let index = 0; index < count; index++) {
      await firstValueFrom(service.create(`Extra ${String(index).padStart(2, '0')}`));
    }
    await openAgain();
  }

  it('loads the categories twenty at a time', async () => {
    await addCategories(20);
    expect(names()).toHaveLength(20);
    expect(page.textContent).toContain('Mostrando 20 de 26');

    await click(button('Carregar mais'));

    expect(names()).toHaveLength(26);
    expect(button('Carregar mais')).toBeUndefined();
  });

  it('confirms a category created beyond the loaded page', async () => {
    await addCategories(20);

    await type('#new-category', 'Zoológico');
    await click(button('Criar'));

    expect(names()).not.toContain('Zoológico');
    expect(page.textContent).toContain('Categoria criada.');
  });

  it('explains the limit of categories', async () => {
    await addCategories(94);

    await type('#new-category', 'Uma a mais');
    await click(button('Criar'));

    expect(page.textContent).toContain('Você chegou ao limite de 100 categorias.');
  });

  it('explains a failure to load and tries again', async () => {
    const list = vi
      .spyOn(TestBed.inject(CategoriesService), 'list')
      .mockReturnValue(throwError(() => new Error()));
    harness = await openAgain();
    expect(page.textContent).toContain('Não foi possível carregar as categorias.');
    list.mockRestore();

    await click(button('Tentar de novo'));

    expect(names()).toContain('Lazer');
  });
});
