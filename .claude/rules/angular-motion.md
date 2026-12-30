---
paths:
  - 'organization-front/src/**/*.html'
  - 'organization-front/src/**/*.css'
  - 'organization-front/src/**/*.ts'
description: 'Every front change is animated'
---

# Motion Rules

- Everything implemented in the front is animated. For each new or changed screen or component, decide how it enters, leaves and responds to interaction.
- `docs/design-system/movimento.md` holds the durations, recipes and ideas. Read it before building UI.
- Reuse the global classes `fade-in` and `list-leave` and the tokens `--motion-enter` / `--motion-exit` from `src/styles.css`. Add new motion there and in the doc.
- Keep it short and subtle; never delay a click, focus or typing. Respect `prefers-reduced-motion`.
- Use CSS, `animate.enter` / `animate.leave` and view transitions. No `@angular/animations`; ask before adding a library.
