import { UnauthorizedError } from '../../../core/errors/domain.error.js';

export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super('E-mail ou senha incorretos.');
  }
}
