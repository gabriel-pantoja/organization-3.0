import type { DataSourceOptions } from 'typeorm';
import type { EnvironmentVariables } from '../core/config/env.validation.js';

type DatabaseEnv = Pick<
  EnvironmentVariables,
  'DB_HOST' | 'DB_PORT' | 'DB_NAME' | 'DB_USER' | 'DB_PASSWORD'
>;

/** Opções compartilhadas pela aplicação e pela CLI de migrations. */
export function databaseOptions(env: DatabaseEnv) {
  return {
    type: 'mysql',
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    charset: 'utf8mb4',
    timezone: 'Z',
    // Vencimento é data sem hora: chega como 'AAAA-MM-DD', não como Date.
    dateStrings: ['DATE'],
    synchronize: false,
  } satisfies DataSourceOptions;
}
