import { InvalidInputError } from '../../../core/errors/domain.error.js';

export class InvalidPasswordLinkError extends InvalidInputError {
  constructor() {
    super('Link inválido, vencido ou já usado.');
  }
}
