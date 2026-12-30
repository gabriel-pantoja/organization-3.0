/** Tamanho das colunas que guardam um UUID. */
export const UUID_LENGTH = 36;

/** Código do MySQL para os erros que o código trata. */
export const MYSQL_ERRNO = {
  duplicateEntry: 1062,
  deadlock: 1213,
} as const;

/** Vezes que uma transação é tentada quando há deadlock. */
export const TRANSACTION_ATTEMPTS = 3;
