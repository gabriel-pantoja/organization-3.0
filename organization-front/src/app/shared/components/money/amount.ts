/** `1234,56` ou `1.234,56`; os centavos são opcionais. */
const AMOUNT = /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/;

/** Converte o texto digitado em centavos, sem passar por número decimal. */
export function toCents(text: string): number | null {
  const value = text.trim();
  if (!AMOUNT.test(value)) return null;

  const [reais, cents = ''] = value.replace(/\./g, '').split(',');
  return Number(reais) * 100 + Number(cents.padEnd(2, '0'));
}

/** Centavos como o texto do campo de valor: `123456` vira `1.234,56`. */
export function toAmountText(cents: number): string {
  const reais = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, '.');
  return `${reais},${String(cents % 100).padStart(2, '0')}`;
}

/**
 * Máscara do campo de valor: os dígitos entram pela direita, como centavos.
 * Sem dígitos ou só com zeros devolve vazio, para o campo poder ser apagado.
 */
export function maskAmount(text: string): string {
  // 12 dígitos passam do valor máximo aceito sem perder precisão.
  const cents = Number(text.replace(/\D/g, '').slice(0, 12));
  return cents ? toAmountText(cents) : '';
}
