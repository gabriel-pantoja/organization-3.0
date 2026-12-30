import { InvalidInputError } from '../../../core/errors/domain.error.js';

export class FuturePaymentError extends InvalidInputError {
  constructor() {
    super('A data do pagamento não pode ser futura.');
  }
}
