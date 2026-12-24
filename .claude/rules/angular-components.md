---
paths:
  - 'organization-front/src/**/*.component.ts'
  - 'organization-front/src/**/*.component.html'
description: 'Angular 19 components, templates and signal state'
---

# Component Rules

- Components are standalone and set `changeDetection: ChangeDetectionStrategy.OnPush`.
- Inject with `inject()`, not constructor parameters.
- Use `input()`, `input.required()`, `output()`, `model()`, `viewChild()` instead of the decorator equivalents.
- Local state is `signal()`; derived state is `computed()`. Never copy one signal into another through `effect()`.
- Members used only by the template are `protected`; inputs, outputs and injected services are `readonly`.
- Put host bindings in the `host` metadata, not `@HostBinding` / `@HostListener`.
- Templates use `@if`, `@for` (always with `track`, by id when the item has one) and `@switch`, not `*ngIf` / `*ngFor`.
- No filtering, sorting or object building in templates: use `computed()` or a pure pipe.
- Money (integer cents) and due dates (`AAAA-MM-DD`) are formatted only in the template. Never turn a due date into an instant with `new Date('AAAA-MM-DD')`, which shifts the day.

## API status in Angular 19

| API | Status | Use |
|---|---|---|
| `input`, `output`, `model`, signal queries | stable | yes |
| `effect`, `linkedSignal`, `toSignal`, `toObservable` | developer preview | only when `computed` does not solve it |
| `resource`, `rxResource`, `httpResource`, `afterRenderEffect`, zoneless | experimental | no |
