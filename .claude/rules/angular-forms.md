---
paths:
  - 'organization-front/src/**/*.component.ts'
  - 'organization-front/src/**/*.component.html'
description: 'Typed reactive forms, validation and money input'
---

# Form Rules

Applies when the component has a form.

- Use typed reactive forms built with `inject(NonNullableFormBuilder)`. No `ngModel` forms, and no Signal Forms (not available in Angular 19).
- Validators mirror the API DTO rules. The API remains the authority: show its 400 and 409 errors on the form.
- On invalid submit, call `markAllAsTouched()` and do not send.
- Disable the submit button while the request is pending.
- Money typed in reais is converted to integer cents by parsing the string (`'1.234,56'` → `123456`), never by multiplying a float. Keep this in one shared, tested function.
- `<input type="date">` already yields `AAAA-MM-DD`: send the string as is.
