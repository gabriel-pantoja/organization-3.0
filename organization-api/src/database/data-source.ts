// DataSource usado só pela CLI do TypeORM, sobre o código compilado.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';
import { ENV_FILE_PATH } from '../core/config/env-file.js';
import { validate } from '../core/config/env.validation.js';
import { databaseOptions } from './database-options.js';

if (existsSync(ENV_FILE_PATH)) {
  // Não sobrescreve variáveis já definidas no ambiente.
  process.loadEnvFile(ENV_FILE_PATH);
}

const fromHere = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

export default new DataSource({
  ...databaseOptions(validate(process.env)),
  entities: [fromHere('../**/*.entity.js')],
  migrations: [fromHere('./migrations/*.js')],
});
