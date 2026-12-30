---
paths:
  - 'organization-front/src/**/*.scss'
  - 'organization-front/src/**/*.css'
  - 'organization-front/src/**/*.html'
description: 'Design tokens and accessibility'
---

# Style and Accessibility Rules

- `docs/design-system/` is the reference for tokens, components and screen patterns. Read it before building UI.
- Colors, radii and typography come from the tokens in the global stylesheet (`src/styles.css`). No loose hex or px values in components; add the token first, in the docs too.
- Component styles stay encapsulated: no `::ng-deep`.
- Each screen has its own `<screen>.css` (`styleUrl`). Templates use named classes (`login__title`), not loose Tailwind utilities; utilities go in the CSS through `@apply`, after `@reference` to `src/styles.css`.
- `src/styles.css` holds only global styles (tokens, base, spartan adjustments).
- Use semantic elements: `button` for actions, `a` for navigation. Never a clickable `div`.
- Every field has a `<label>`; its error message is linked with `aria-describedby`.
- Every interactive element works by keyboard and has visible focus.
- Color is never the only signal (an overdue bill also says so in text).
- Interface text is in Brazilian Portuguese.
