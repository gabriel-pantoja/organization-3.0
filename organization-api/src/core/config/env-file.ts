import { fileURLToPath } from 'node:url';

// O `.env` fica na raiz do repositório. O caminho vale em `src/` e em `dist/`,
// que têm a mesma profundidade.
export const ENV_FILE_PATH = fileURLToPath(
  new URL('../../../../.env', import.meta.url),
);
