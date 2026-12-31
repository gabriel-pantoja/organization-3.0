import type { Page, PageRequest } from '../app/core/interfaces/page';

/** Recorta a página pedida, como a API faz. */
export const pageOf = <T>(all: T[], { page, limit }: PageRequest): Page<T> => ({
  items: all.slice((page - 1) * limit, page * limit),
  page,
  limit,
  total: all.length,
});
