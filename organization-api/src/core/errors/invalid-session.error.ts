import { UnauthorizedError } from './domain.error.js';

export class InvalidSessionError extends UnauthorizedError {
  constructor() {
    super('Sessão inválida ou vencida.');
  }
}
