/** Tamanho máximo do nome, na coluna e na entrada. */
export const CATEGORY_NAME_LENGTH = 40;

/** Máximo por pessoa: mantém `/categories/options` pequeno. */
export const CATEGORY_LIMIT = 100;

/** Toda conta nova começa com estas categorias. */
export const DEFAULT_CATEGORIES = [
  'Moradia',
  'Alimentação',
  'Transporte',
  'Saúde',
  'Lazer',
  'Outros',
] as const;
