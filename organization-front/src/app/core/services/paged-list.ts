import { computed, signal, type Signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Observable, Subject, catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import type { Page, PageRequest } from '../interfaces/page';
import { failureMessage } from './failure-message';

export const PAGE_SIZE = 20;

export interface PagedList<T> {
  readonly items: Signal<T[]>;
  readonly total: Signal<number>;
  /** Ainda sem a primeira página. */
  readonly loading: Signal<boolean>;
  /** A primeira página, ou a releitura, falhou. */
  readonly failed: Signal<boolean>;
  readonly loadingMore: Signal<boolean>;
  /** Mensagem de quando a página seguinte falha; vazia sem falha. */
  readonly moreFailure: Signal<string>;
  readonly hasMore: Signal<boolean>;
  /** Busca a página seguinte; serve também para tentar de novo. */
  loadMore(): void;
  /** Busca de novo as páginas já carregadas, depois de uma mudança nos dados. */
  reload(): void;
}

interface State<T> {
  items: T[];
  total: number;
  pages: number;
  loaded: boolean;
  failed: boolean;
  loadingMore: boolean;
  moreFailure: string;
}

const EMPTY = {
  items: [],
  total: 0,
  pages: 0,
  loaded: false,
  failed: false,
  loadingMore: false,
  moreFailure: '',
};

/**
 * Lista carregada aos poucos (ver `docs/pagination.md`). Quando `query` muda, volta à
 * primeira página e abandona o que estava a caminho. Chame em contexto de injeção.
 */
export function pagedList<Q, T extends { id: string }>(
  query: () => Q,
  fetch: (query: Q, page: PageRequest) => Observable<Page<T>>,
): PagedList<T> {
  const state = signal<State<T>>(EMPTY);
  const commands = new Subject<'more' | 'reload'>();
  const patch = (changes: Partial<State<T>>) =>
    state.update((current) => ({ ...current, ...changes }));

  /** As páginas de `first` a `last`, juntas. */
  const request = (current: Q, first: number, last: number) =>
    forkJoin(
      Array.from({ length: last - first + 1 }, (_, index) =>
        fetch(current, { page: first + index, limit: PAGE_SIZE }),
      ),
    ).pipe(
      map((pages) => ({
        items: pages.flatMap((page) => page.items),
        total: pages.at(-1)!.total,
      })),
    );

  const first = (current: Q, pages: number) =>
    request(current, 1, pages).pipe(
      map(({ items, total }) => () => {
        const loadedPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
        patch({ ...EMPTY, items, total, pages: loadedPages, loaded: true });
      }),
      catchError(() => of(() => patch({ failed: true, loadingMore: false }))),
    );

  const next = (current: Q) => {
    const page = state().pages + 1;
    patch({ loadingMore: true, moreFailure: '' });
    return request(current, page, page).pipe(
      map(({ items, total }) => () => {
        // Se algo mudou nos dados entre uma página e outra, um item pode voltar.
        const known = new Set(state().items.map((item) => item.id));
        const added = items.filter((item) => !known.has(item.id));
        patch({
          items: [...state().items, ...added],
          total,
          pages: page,
          loadingMore: false,
        });
      }),
      catchError((error: unknown) => {
        const moreFailure = failureMessage(error, 'Não foi possível carregar mais itens.');
        return of(() => patch({ loadingMore: false, moreFailure }));
      }),
    );
  };

  toObservable(computed(query))
    .pipe(
      switchMap((current) => {
        state.set(EMPTY);
        return commands.pipe(
          startWith('reload' as const),
          // Uma releitura cancela a página seguinte que estiver a caminho.
          switchMap((command) => {
            if (command === 'more') return next(current);

            patch({ failed: false, loadingMore: false, moreFailure: '' });
            return first(current, Math.max(1, state().pages));
          }),
        );
      }),
      takeUntilDestroyed(),
    )
    .subscribe((apply) => apply());

  const hasMore = computed(() => state().loaded && state().items.length < state().total);

  return {
    items: computed(() => state().items),
    total: computed(() => state().total),
    loading: computed(() => !state().loaded),
    failed: computed(() => state().failed),
    loadingMore: computed(() => state().loadingMore),
    moreFailure: computed(() => state().moreFailure),
    hasMore,
    loadMore: () => {
      if (hasMore() && !state().loadingMore) commands.next('more');
    },
    reload: () => commands.next('reload'),
  };
}
