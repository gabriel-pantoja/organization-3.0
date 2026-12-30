import type { EntityManager } from 'typeorm';
import { TRANSACTION_ATTEMPTS } from './database.constants.js';
import { isDeadlock } from './mysql-error.js';

/**
 * Transação repetida por inteiro em caso de deadlock. `work` pode rodar mais de
 * uma vez: use só o `manager` recebido e deixe efeitos externos para depois.
 */
export async function runInTransaction<T>(
  manager: EntityManager,
  work: (manager: EntityManager) => Promise<T>,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await manager.transaction(work);
    } catch (error) {
      if (!isDeadlock(error) || attempt === TRANSACTION_ATTEMPTS) {
        throw error;
      }
    }
  }
}
