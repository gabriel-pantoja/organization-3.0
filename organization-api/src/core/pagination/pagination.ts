/** Tamanho da página quando o pedido não diz, e o maior aceito. */
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
/** Evita um `OFFSET` que o banco não entende. */
export const MAX_PAGE = 1_000_000;

export interface PageRequest {
  page: number;
  limit: number;
}

/** Formato de toda lista paginada da API. Ver `docs/pagination.md`. */
export interface Paginated<T> extends PageRequest {
  items: T[];
  total: number;
}

/** `skip` e `take` do TypeORM para a página pedida. */
export const pageWindow = ({ page, limit }: PageRequest) => ({
  skip: (page - 1) * limit,
  take: limit,
});

/** Monta a resposta a partir do resultado de `findAndCount` ou `getManyAndCount`. */
export const paginated = <E, R>(
  [items, total]: [E[], number],
  { page, limit }: PageRequest,
  toResponse: (item: E) => R,
): Paginated<R> => ({
  items: items.map((item) => toResponse(item)),
  page,
  limit,
  total,
});
