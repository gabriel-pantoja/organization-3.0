// Prepara o `organization_test` para os testes de integração e e2e.
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { ENV_FILE_PATH } from '../src/core/config/env-file.js';
import { RefreshToken } from '../src/modules/auth/entities/refresh-token.entity.js';
import { validate } from '../src/core/config/env.validation.js';
import { databaseOptions } from '../src/database/database-options.js';
import { CreateUsers1798173404093 } from '../src/database/migrations/1798173404093-CreateUsers.js';
import { CreateRefreshTokens1798174737079 } from '../src/database/migrations/1798174737079-CreateRefreshTokens.js';
import { Bill } from '../src/modules/bills/entities/bill.entity.js';
import { CreateBills1798212657912 } from '../src/database/migrations/1798212657912-CreateBills.js';
import { Category } from '../src/modules/categories/entities/category.entity.js';
import { CreateCategories1798257383082 } from '../src/database/migrations/1798257383082-CreateCategories.js';
import { AddRefreshTokenUpdatedAt1798258404461 } from '../src/database/migrations/1798258404461-AddRefreshTokenUpdatedAt.js';
import { AddBillPayment1798656252773 } from '../src/database/migrations/1798656252773-AddBillPayment.js';
import { User } from '../src/modules/users/entities/user.entity.js';

/** Aplica as migrations pendentes e apaga os dados. */
export async function resetTestDatabase(): Promise<void> {
  if (existsSync(ENV_FILE_PATH)) {
    // As variáveis do Vitest têm precedência sobre o arquivo.
    process.loadEnvFile(ENV_FILE_PATH);
  }

  const dataSource = new DataSource({
    // `validate` recusa, em teste, um banco que não termine em `_test`.
    ...databaseOptions(validate(process.env)),
    entities: [User, RefreshToken, Bill, Category],
    migrations: [
      CreateUsers1798173404093,
      CreateRefreshTokens1798174737079,
      CreateBills1798212657912,
      CreateCategories1798257383082,
      AddRefreshTokenUpdatedAt1798258404461,
      AddBillPayment1798656252773,
    ],
  });
  await dataSource.initialize();

  try {
    await dataSource.runMigrations();
    await dataSource.query('DELETE FROM users');
  } finally {
    await dataSource.destroy();
  }
}
