---
paths:
  - 'organization-front/src/**/*.service.ts'
  - 'organization-front/src/app/core/services/**/*.ts'
  - 'organization-front/src/**/*.interceptor.ts'
  - 'organization-front/src/app/app.config.ts'
description: 'HTTP services, interceptors and error handling'
---

# HTTP Rules

- Only services call `HttpClient`. They return typed `Observable`s and do not subscribe.
- URLs are relative and start with `/api`.
- List endpoints are paginated: use `pagedList` and `app-infinite-list`, and never filter, sort or total a page on the front. See `docs/pagination.md`.
- Register with `provideHttpClient(withInterceptors([...]))`. Interceptors are `HttpInterceptorFn` functions.
- On 401, the interceptor calls `POST /api/auth/refresh` once and repeats the request; if that fails, it goes to login.
  - Concurrent 401s share one in-flight refresh.
  - The `/api/auth/*` calls themselves are never retried, to avoid loops. The exception is `GET /api/auth/me`, which is renewed like any other request; otherwise a reload after the access token expires would end the session.
- Never store tokens in `localStorage` or `sessionStorage`; the session is an `httpOnly` cookie.
- Do not swallow errors: no `catchError` returning `null` or `[]` to hide a failure. The screen shows loading, error and empty states as distinct states, with messages in Portuguese.
- Every manual `subscribe` to a long-lived stream uses `takeUntilDestroyed()`.
