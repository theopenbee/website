# OpenBee website: project instructions

## Design system

Reuse the site components in `src/components/site/` and the shared theme in `src/styles/tokens.css`. Use semantic colors such as `--background`, `--surface`, `--foreground`, `--text-secondary`, `--border`, `--accent`, `--success`, `--warning` and `--danger`. Keep component styles in CSS modules or scoped Astro styles.

### Border radius (strict)

Use `var(--radius-control)`, `var(--radius-panel)`, `var(--radius-surface)`, `var(--radius-inset)` or `var(--radius-pill)`. Never hard-code a radius. Nested corners are concentric: inner radius = outer radius minus the padding between them.

## Copy

Use sentence case and make only claims you can support. Avoid eyebrow labels and em dashes. Label buttons with a verb and an object. Every visible string lives in `src/i18n/content.ts`, in English and Chinese. Docs pages are Markdown in `src/content/docs/`, English under `docs/` and Chinese under `zh/docs/`.

## Code style

Do not write code comments, except ones the code needs to run. Prefer English for everything in code; the Chinese copy in `src/i18n/content.ts` is the exception.
