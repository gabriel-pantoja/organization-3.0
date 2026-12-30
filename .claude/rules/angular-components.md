---
paths:
  - 'organization-front/src/app/**/*.ts'
  - 'organization-front/src/app/**/*.html'
description: 'Angular 22 components, templates and signal state'
---

# Component Rules

- Reusable components live in `shared/components/<name>/`. `shared/components/ui/` is spartan-generated code: these rules do not require rewriting it.
- Enums, data interfaces and services live in `core/enums/`, `core/interfaces/` and `core/services/`, never inside a module.
- Components are standalone. `OnPush` is the default in Angular 22: do not set `changeDetection`. The app is zoneless, so state the template reads must be a signal.
- Inject with `inject()`, not constructor parameters.
- Use `input()`, `input.required()`, `output()`, `model()`, `viewChild()` instead of the decorator equivalents.
- Local state is `signal()`; derived state is `computed()`. Never copy one signal into another through `effect()`.
- Members used only by the template are `protected`; inputs, outputs and injected services are `readonly`.
- Put host bindings in the `host` metadata, not `@HostBinding` / `@HostListener`.
- Templates use `@if`, `@for` (always with `track`, by id when the item has one) and `@switch`, not `*ngIf` / `*ngFor`.
- No filtering, sorting or object building in templates: use `computed()` or a pure pipe.
- Money (integer cents) and due dates (`AAAA-MM-DD`) are formatted only in the template. Never turn a due date into an instant with `new Date('AAAA-MM-DD')`, which shifts the day.

## API status in Angular 22

`input`, `output`, `model`, signal queries, `linkedSignal`, `effect` and Signal Forms are stable. Check the status of any other recent API in the Angular 22 docs before using it.
