/** Tamanho máximo da descrição, na coluna e na entrada. */
export const BILL_DESCRIPTION_LENGTH = 100;

export const PAYMENT_METHODS = ['pix', 'boleto', 'ted'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const BANKS = [
  'banco-do-brasil',
  'bradesco',
  'btg-pactual',
  'c6-bank',
  'caixa',
  'inter',
  'itau',
  'mercado-pago',
  'nubank',
  'picpay',
  'santander',
  'sicoob',
  'sicredi',
  'other',
] as const;
export type Bank = (typeof BANKS)[number];

/** Tamanho das colunas que guardam os códigos acima. */
export const PAYMENT_CODE_LENGTH = 20;
