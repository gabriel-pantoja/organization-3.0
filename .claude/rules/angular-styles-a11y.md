---
paths:
  - 'organization-front/src/**/*.scss'
  - 'organization-front/src/**/*.css'
  - 'organization-front/src/**/*.component.html'
description: 'Design tokens and accessibility'
---

# Style and Accessibility Rules

- `docs/design-system/` is the reference for tokens, components and screen patterns. Read it before building UI.
- Colors, radii and typography come from the tokens in the global stylesheet (`src/styles.scss` today, `src/styles.css` after the Tailwind migration). No loose hex or px values in components; add the token first, in the docs too.
- Component styles stay encapsulated: no `::ng-deep`.
- Use semantic elements: `button` for actions, `a` for navigation. Never a clickable `div`.
- Every field has a `<label>`; its error message is linked with `aria-describedby`.
- Every interactive element works by keyboard and has visible focus.
- Color is never the only signal (an overdue bill also says so in text).
- Interface text is in Brazilian Portuguese.
