---
paths:
  - 'organization-front/src/**/*.routes.ts'
  - 'organization-front/src/**/*.guard.ts'
description: 'Lazy routes, functional guards and feature boundaries'
---

# Routing Rules

- Every feature is lazy loaded with `loadComponent` or `loadChildren`.
- Each feature owns its `<name>.routes.ts`; `app.routes.ts` only composes them.
- Guards are functions (`CanActivateFn`, `CanMatchFn`) using `inject()`. Redirect by returning a `UrlTree`, not by calling `navigate`.
- A guard improves navigation only. The API is what protects the data.
- A feature never imports from another feature; shared code goes to `shared/` or `core/`.
