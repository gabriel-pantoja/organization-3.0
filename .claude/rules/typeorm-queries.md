---
paths:
  - 'organization-api/src/**/*.service.ts'
  - 'organization-api/src/**/*.repository.ts'
description: 'TypeORM query pitfalls — silent footguns when reading/writing through repositories'
---

# TypeORM Query Rules

TypeORM 1.x with MySQL 8.4.

## `null` and `undefined` in `where` throw

By default, find and repository methods throw when a `where` value is `null` or `undefined`. Use `IsNull()` to match SQL `NULL`, and omit a filter that was not provided:

```typescript
import { IsNull, Not } from 'typeorm';

repo.find({ where: { userId, paidAt: IsNull() } });
repo.find({ where: { userId, paidAt: Not(IsNull()) } });
repo.find({ where: { userId, ...(categoryId && { categoryId }) } });
```

Do not set `invalidWhereValuesBehavior` to `'ignore'`: a missing `userId` would return other users' data. `QueryBuilder.where()` is **not** covered by this check, so validate values before passing them.

## MySQL transactions

- A duplicate key error (`errno 1062`) rolls back only the failed statement; the transaction stays usable.
- A deadlock (`errno 1213`) rolls back the whole transaction; retry the entire `dataSource.transaction(...)` call, not one statement.
- Inside a transaction, use only the `manager` received by the callback.

## `findOne` vs `findOneOrFail`

- `findOne` returns `null` when no row matches — caller must handle the `null` and throw a domain exception if absence is an error.
- `findOneOrFail` throws TypeORM's `EntityNotFoundError` — only use it when the absence is genuinely exceptional and you do **not** want to convert it into a domain-specific exception. Prefer `findOne` + explicit domain exception in service code so error filters can map the response cleanly.

## Selecting columns excluded with `select: false`

Sensitive columns declared with `{ select: false }` (passwords, tokens) are absent from default queries. To load them in flows that legitimately need them (e.g., login):

```typescript
repo.findOne({
  where: { email },
  select: ['id', 'email', 'passwordHash'],
});
```

Or use the QueryBuilder with `.addSelect('user.passwordHash')`. Never remove `select: false` from the entity to "make it easier" — that leaks the column into every default query.
