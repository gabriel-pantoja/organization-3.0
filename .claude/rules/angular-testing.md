---
paths:
  - 'organization-front/src/**/*.spec.ts'
description: 'Front-end tests with Vitest'
---

# Front-end Testing Rules

Runner: Vitest with jsdom, through `ng test`. Use `vi.fn` and `vi.spyOn`, never `jasmine.*` or `jest.*`.

- The app is zoneless: wait with `await fixture.whenStable()`, not `fixture.detectChanges()` or `fakeAsync`.

- Standalone components go in `imports`, not `declarations`.
- Set inputs with `fixture.componentRef.setInput()`.
- HTTP: `provideHttpClient()` followed by `provideHttpClientTesting()`, and `httpTesting.verify()` in `afterEach`.
- Routing: use `provideRouter()` and `RouterTestingHarness`.
- Test what the user sees and does: query the DOM, click, type. Do not assert on private members.
- Cover loading, error and empty states, not only success.
