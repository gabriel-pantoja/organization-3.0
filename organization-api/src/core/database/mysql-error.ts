import { QueryFailedError } from 'typeorm';
import { MYSQL_ERRNO } from './database.constants.js';

const hasErrno = (error: unknown, errno: number): boolean =>
  error instanceof QueryFailedError &&
  (error.driverError as { errno?: number }).errno === errno;

/** O banco recusou um valor repetido num índice único. */
export const isDuplicateKey = (error: unknown): boolean =>
  hasErrno(error, MYSQL_ERRNO.duplicateEntry);

/** O banco desfez a transação inteira para resolver um impasse. */
export const isDeadlock = (error: unknown): boolean =>
  hasErrno(error, MYSQL_ERRNO.deadlock);
