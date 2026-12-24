---
paths:
  - 'organization-api/src/**/*.ts'
  - 'organization-api/test/**/*.ts'
  - 'organization-front/src/**/*.ts'
description: 'TypeScript strictness rules — keep tsc --noEmit clean at all times'
---

# TypeScript Rules

Both apps compile with `strict` settings (`strictNullChecks`, etc.). The type check (commands in each app's `CLAUDE.md`) must exit with code 0 before any task is considered done — never leave compilation errors as debt for a future cleanup task.

## Type-Only Imports

Use `import type` for interfaces and type aliases:

```typescript
import type { JwtPayload } from './types/jwt-payload.js';
import type { ConfigType } from '@nestjs/config';
```

**Never** use `import type` for a class that Angular injects. In the API, also never use it for a class that Nest needs at runtime, even if it only appears as an annotation:

- constructor-injected providers (`private readonly billsService: BillsService`)
- DTO classes in `@Body()`, `@Query()`, `@Param()` (the `ValidationPipe` needs the class)
- entity classes used in relations or `@InjectRepository`

`emitDecoratorMetadata` records these classes at runtime; a type-only import erases them and breaks injection or validation.

If the same module exports both values and types, use the inline form:

```typescript
import { someFunction, type SomeType } from './module.js';
```

## NestJS ConfigType (API only)

When injecting a typed config built with `registerAs`, use `ConfigType<typeof myConfig>` from `@nestjs/config` — not `ReturnType<typeof myConfig>`:

```typescript
import authConfig from './auth.config.js';
import type { ConfigType } from '@nestjs/config';

constructor(
  @Inject(authConfig.KEY)
  private readonly config: ConfigType<typeof authConfig>,
) {}
```

`ConfigType` resolves promises returned by async factories; `ReturnType` does not.

## Strict Null Defaults (API only)

When reading optional env vars with `process.env.X` directly, narrow before use:

```typescript
const port = parseInt(process.env.PORT ?? '3000', 10);
```

Never rely on `parseInt(undefined)` or pass possibly-undefined values into APIs that require a defined argument.

## Library-Specific Type Casts (API only)

Some libraries use branded string types (`StringValue` from `ms`, etc.) that a plain `string` does not satisfy. Cast at the boundary where the value enters the library API rather than widening the source type. See `auth-jwt.md` for the JWT `expiresIn` example; the same principle applies to any branded-string library you integrate.

For typed config providers built with `registerAs`, see also the `typeorm-migrations.md` note on test `DataSource` entity arrays.
