export enum PaymentMethod {
  Pix = 'pix',
  Boleto = 'boleto',
  Ted = 'ted',
}

export const PAYMENT_METHOD_NAMES: Record<PaymentMethod, string> = {
  [PaymentMethod.Pix]: 'PIX',
  [PaymentMethod.Boleto]: 'Boleto',
  [PaymentMethod.Ted]: 'TED',
};
