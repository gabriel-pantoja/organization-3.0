import { NotFoundError } from '../../../core/errors/domain.error.js';

/** Vale também para categoria de outra pessoa, para não revelar que existe. */
export class CategoryNotFoundError extends NotFoundError {
  constructor() {
    super('Categoria não encontrada.');
  }
}
