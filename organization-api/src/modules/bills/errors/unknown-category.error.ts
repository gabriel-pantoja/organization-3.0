import { InvalidInputError } from '../../../core/errors/domain.error.js';

/** Categoria inexistente ou de outra pessoa: a resposta é a mesma. */
export class UnknownCategoryError extends InvalidInputError {
  constructor() {
    super('Categoria inválida.');
  }
}
