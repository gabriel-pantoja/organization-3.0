import { ConflictError } from '../../../core/errors/domain.error.js';

export class CategoryNameTakenError extends ConflictError {
  constructor() {
    super('Já existe uma categoria com esse nome.');
  }
}
