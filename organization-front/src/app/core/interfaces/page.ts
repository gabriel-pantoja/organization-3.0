/** Qual página pedir, a partir de 1. */
export interface PageRequest {
  page: number;
  limit: number;
}

/** Resposta de toda lista paginada da API. */
export interface Page<T> extends PageRequest {
  items: T[];
  /** Itens em todas as páginas. */
  total: number;
}
