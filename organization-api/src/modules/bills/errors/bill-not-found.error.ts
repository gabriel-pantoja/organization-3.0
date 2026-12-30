import { NotFoundError } from '../../../core/errors/domain.error.js';

/** Vale também para conta de outra pessoa, para não revelar que existe. */
export class BillNotFoundError extends NotFoundError {
  constructor() {
    super('Conta não encontrada.');
  }
}
