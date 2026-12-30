export enum Bank {
  BancoDoBrasil = 'banco-do-brasil',
  Bradesco = 'bradesco',
  BtgPactual = 'btg-pactual',
  C6Bank = 'c6-bank',
  Caixa = 'caixa',
  Inter = 'inter',
  Itau = 'itau',
  MercadoPago = 'mercado-pago',
  Nubank = 'nubank',
  PicPay = 'picpay',
  Santander = 'santander',
  Sicoob = 'sicoob',
  Sicredi = 'sicredi',
  Other = 'other',
}

/** Na ordem em que aparecem na seleção. */
export const BANK_NAMES: Record<Bank, string> = {
  [Bank.BancoDoBrasil]: 'Banco do Brasil',
  [Bank.Bradesco]: 'Bradesco',
  [Bank.BtgPactual]: 'BTG Pactual',
  [Bank.C6Bank]: 'C6 Bank',
  [Bank.Caixa]: 'Caixa',
  [Bank.Inter]: 'Inter',
  [Bank.Itau]: 'Itaú',
  [Bank.MercadoPago]: 'Mercado Pago',
  [Bank.Nubank]: 'Nubank',
  [Bank.PicPay]: 'PicPay',
  [Bank.Santander]: 'Santander',
  [Bank.Sicoob]: 'Sicoob',
  [Bank.Sicredi]: 'Sicredi',
  [Bank.Other]: 'Outro',
};
