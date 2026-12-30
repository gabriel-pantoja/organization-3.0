import { ConflictError } from '../../../core/errors/domain.error.js';

export class EmailAlreadyRegisteredError extends ConflictError {
  constructor() {
    super('Este e-mail já está cadastrado.');
  }
}
