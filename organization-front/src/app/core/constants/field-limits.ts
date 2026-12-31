/** Os mesmos limites dos DTOs da API. */
export const FIELD_LIMITS = {
  userName: 100,
  email: 254,
  passwordMin: 8,
  passwordMax: 128,
  billDescription: 100,
  categoryName: 40,
  categoriesPerUser: 100,
  /** Maior valor da coluna `int` do banco. */
  amountCents: 2_147_483_647,
} as const;
