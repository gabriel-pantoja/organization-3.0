// Garante que o `schema.sql` cria o mesmo banco que as migrations.
import { readdirSync, readFileSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { resetTestDatabase } from '../../test/database.js';
import { validate } from '../core/config/env.validation.js';
import { databaseOptions } from './database-options.js';

const script = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

describe('schema.sql', () => {
  let dataSource: DataSource;

  async function tableNames(): Promise<string[]> {
    const rows: { name: string }[] = await dataSource.query(
      'SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY table_name',
    );
    return rows.map((row) => row.name);
  }

  async function snapshot() {
    const tables: Record<string, string> = {};
    for (const name of await tableNames()) {
      const [row] = await dataSource.query(`SHOW CREATE TABLE \`${name}\``);
      // O contador depende do histórico do banco, não do schema.
      tables[name] = row['Create Table'].replace(/ AUTO_INCREMENT=\d+/, '');
    }
    const migrations: { name: string }[] = await dataSource.query(
      'SELECT `timestamp`, `name` FROM `migrations` ORDER BY `timestamp`',
    );
    return { tables, migrations };
  }

  async function dropAllTables(): Promise<void> {
    const names = (await tableNames()).map((name) => `\`${name}\``);
    if (names.length === 0) return;
    // Numa só consulta, para valer na mesma conexão.
    await dataSource.query(
      `SET FOREIGN_KEY_CHECKS = 0; DROP TABLE ${names.join(', ')}; SET FOREIGN_KEY_CHECKS = 1`,
    );
  }

  let fromMigrations: Awaited<ReturnType<typeof snapshot>>;
  let fromScript: Awaited<ReturnType<typeof snapshot>>;

  beforeAll(async () => {
    await resetTestDatabase();
    // `resetTestDatabase` já carregou o .env, e `validate` só aceita `_test`.
    dataSource = new DataSource({
      ...databaseOptions(validate(process.env)),
      multipleStatements: true,
    });
    await dataSource.initialize();

    fromMigrations = await snapshot();
    await dropAllTables();
    await dataSource.query(script);
    fromScript = await snapshot();
  });

  afterAll(async () => {
    // Devolve o banco como as migrations o criam, para as outras suítes.
    await dropAllTables();
    await dataSource.destroy();
    await resetTestDatabase();
  });

  it('should create the same tables as the migrations', () => {
    expect(fromScript.tables).toEqual(fromMigrations.tables);
  });

  it('should mark every migration file as applied', () => {
    const files = readdirSync(new URL('./migrations/', import.meta.url))
      .filter((file) => file.endsWith('.ts'))
      .map((file) => file.replace(/^(\d+)-(.+)\.ts$/, '$2$1'))
      .sort();

    expect(fromScript.migrations.map((row) => row.name).sort()).toEqual(files);
    expect(fromScript.migrations).toEqual(fromMigrations.migrations);
  });

  it('should leave the application tables empty', async () => {
    const names = (await tableNames()).filter((name) => name !== 'migrations');

    for (const name of names) {
      const [row] = await dataSource.query(
        `SELECT COUNT(*) AS total FROM \`${name}\``,
      );
      expect(Number(row.total)).toBe(0);
    }
  });
});
