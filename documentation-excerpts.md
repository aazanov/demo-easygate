# Documentation excerpts

Each quote contains selected sentences from the named source. Surrounding text is omitted.

## Architecture context

`docs/architecture.md`, §14 “Public UI design system”:

> Storybook with the Next.js/Vite adapter previews UI independently of Payload/PostgreSQL.

## Theme-loading rule

`docs/specs/ui-01-public-form-standardization.md`, “Public UI isolation from Payload” → “Current coupling and migration”:

> Admin Storybook examples that rely on the theme must load it locally; public stories must not load it.

## Helper placement

`docs/tasks/GAR-009.4-public-ui-isolation.md`, “Solution”:

> Keep the admin story theme helper under `src/components/admin/.storybook/` so admin components import an admin-owned helper instead of root Storybook tooling.
