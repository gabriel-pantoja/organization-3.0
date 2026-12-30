import { InvalidInputError } from '../../../core/errors/domain.error.js';

export class WrongCurrentPasswordError extends InvalidInputError {
  constructor() {
    super('A senha atual está incorreta.');
  }
}
