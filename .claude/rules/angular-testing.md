---
paths:
  - 'organization-front/src/**/*.spec.ts'
description: 'Front-end tests with Karma and Jasmine'
---

# Front-end Testing Rules

Runner: Karma with Jasmine. Use `jasmine.createSpyObj` and `spyOn`, never `vi.*` or `jest.*`.

- Standalone components go in `imports`, not `declarations`.
- Set inputs with `fixture.componentRef.setInput()`.
- HTTP: `provideHttpClient()` followed by `provideHttpClientTesting()`, and `httpTesting.verify()` in `afterEach`.
- Routing: use `provideRouter()` and `RouterTestingHarness`.
- Test what the user sees and does: query the DOM, click, type. Do not assert on private members.
- Cover loading, error and empty states, not only success.
