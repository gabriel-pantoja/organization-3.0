import { type EntityManager, QueryFailedError } from 'typeorm';
import { MYSQL_ERRNO, TRANSACTION_ATTEMPTS } from './database.constants.js';
import { runInTransaction } from './run-in-transaction.js';

const failure = (errno: number) =>
  new QueryFailedError('', [], Object.assign(new Error('db'), { errno }));

describe('runInTransaction', () => {
  const transaction = vi.fn();
  const manager = { transaction } as unknown as EntityManager;
  const work = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should try again after a deadlock', async () => {
    transaction
      .mockRejectedValueOnce(failure(MYSQL_ERRNO.deadlock))
      .mockResolvedValue('done');

    await expect(runInTransaction(manager, work)).resolves.toBe('done');
    expect(transaction).toHaveBeenCalledTimes(2);
  });

  it('should give up after the last attempt', async () => {
    transaction.mockRejectedValue(failure(MYSQL_ERRNO.deadlock));

    await expect(runInTransaction(manager, work)).rejects.toThrow(
      QueryFailedError,
    );
    expect(transaction).toHaveBeenCalledTimes(TRANSACTION_ATTEMPTS);
  });

  it('should not repeat other errors', async () => {
    transaction.mockRejectedValue(failure(MYSQL_ERRNO.duplicateEntry));

    await expect(runInTransaction(manager, work)).rejects.toThrow(
      QueryFailedError,
    );
    expect(transaction).toHaveBeenCalledTimes(1);
  });
});
