---
paths:
  - 'organization-front/src/app/**/*.ts'
  - 'organization-front/src/app/**/*.html'
description: 'Signal Forms, validation and money input'
---

# Form Rules

Applies when the component has a form.

- Use Signal Forms (`@angular/forms/signals`): a `signal` model and `form()`, bound with `[formRoot]` and `[formField]`. No `ngModel` or reactive forms.
- Build fields with the spartan `hlmField`, `hlmFieldLabel`, `hlmInput` and `hlm-field-error`, which link the error with `aria-describedby`.
- Validators mirror the API DTO rules. The API remains the authority: show its 400 and 409 errors on the form.
- Submit through the form's `submission` option; `onInvalid` focuses the first invalid field.
- Disable the submit button while the request is pending.
- Money typed in reais is converted to integer cents by parsing the string (`'1.234,56'` → `123456`), never by multiplying a float. Keep this in one shared, tested function.
- `<input type="date">` already yields `AAAA-MM-DD`: send the string as is.
