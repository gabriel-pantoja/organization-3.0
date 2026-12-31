---
paths:
  - 'organization-api/**/migrations/**'
  - 'organization-api/**/*data-source.ts'
  - 'organization-api/**/*.entity.ts'
  - 'organization-api/**/schema.sql'
description: 'Database migration safety rules'
---

# Migration Rules

## Schema Script

Every database change **must** rewrite `organization-api/src/database/schema.sql` in the same task: the table definitions and the `INSERT` into `migrations`. Steps in `docs/database.md` → "Script SQL". `schema.integration-spec.ts` fails when the script and the migrations diverge.

## Immutability

- Never edit a migration that has already been executed — create a new one instead
- If a migration needs to be reverted, write a new migration that undoes the change

## Generation

- Always generate migrations via TypeORM CLI (`typeorm migration:generate` or `typeorm migration:create`)
- Never write migration SQL by hand unless the CLI cannot express the change (e.g., data migrations)

## Safety

- Never use `synchronize: true` in any environment — migrations are the only sanctioned way to change the schema
- Test migrations against a fresh database before considering them done
- MySQL commits DDL implicitly: a migration that fails halfway is **not** rolled back. Keep each migration small
- `IF EXISTS` / `IF NOT EXISTS` work for tables in MySQL, not for `ADD COLUMN`

## Recovering from `synchronize` Residue

If you find entities in `src/` whose tables already exist in the database but have **no corresponding migration file on disk**, the database was previously populated by `synchronize: true` (or by a deleted migration). Do **not** try to "patch" the schema with a new migration on top — the generated diff will be empty and TypeORM will think everything is fine while the migration table is wrong.

Correct recovery:

1. Drop the orphan tables in the dev database, children first (MySQL ignores `DROP TABLE ... CASCADE`).
2. Clear the `migrations` table if it has stale rows.
3. Run `typeorm migration:generate` against the empty database — it will now produce a complete `CREATE TABLE` migration that matches the entities.
4. Run the new migration to recreate the tables cleanly.

## Migration Tests Must Restore DB State

Any test that exercises the migration runner (`runMigrations` / `undoLastMigration`) leaves the database in a non-default state. Other suites in the same test run will see missing tables and fail mysteriously.

Always restore the schema in `afterAll`:

```typescript
afterAll(async () => {
  await dataSource.runMigrations(); // re-apply everything that was undone
  await dataSource.destroy();
});
```

## Migrations and Entities in Tests

For a test `DataSource`, import migration and entity classes and pass them as arrays instead of glob strings (globs do not resolve reliably under Vitest):

```typescript
import { CreateUsers1775687773260 } from '../src/database/migrations/1775687773260-CreateUsers.js';

new DataSource({
  // ...
  entities: [User, Bill, Category],
  migrations: [CreateUsers1775687773260],
});
```

For TypeORM **query** pitfalls (`IsNull`, transactions) that apply in service code, see `typeorm-queries.md`.
