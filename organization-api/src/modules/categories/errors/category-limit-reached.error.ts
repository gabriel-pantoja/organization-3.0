import { InvalidInputError } from '../../../core/errors/domain.error.js';
import { CATEGORY_LIMIT } from '../categories.constants.js';

export class CategoryLimitReachedError extends InvalidInputError {
  constructor() {
    super(`Você chegou ao limite de ${CATEGORY_LIMIT} categorias.`);
  }
}
