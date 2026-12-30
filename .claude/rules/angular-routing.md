---
paths:
  - 'organization-front/src/**/*.routes.ts'
  - 'organization-front/src/**/*.module.ts'
  - 'organization-front/src/**/*.guard.ts'
description: 'Lazy routes, functional guards and module boundaries'
---

# Routing Rules

- Each screen is a module in `modules/<screen>/` with a `<screen>.module.ts`: an `NgModule` that registers its routes with `RouterModule.forChild`. Components stay standalone.
- `app.routes.ts` only composes modules, lazy loading each with `loadChildren`. The one exception is the pathless layout route that loads `AppShell` with `loadComponent` and holds the signed-in screens as `children`.
- Guards are functions (`CanActivateFn`, `CanMatchFn`) using `inject()`. Redirect by returning a `UrlTree`, not by calling `navigate`.
- A guard improves navigation only. The API is what protects the data.
- A module never imports from another module; shared code goes to `shared/` or `core/`.
