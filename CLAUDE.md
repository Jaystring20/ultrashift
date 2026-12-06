# CLAUDE.md

Guidance for Claude Code working in this repository.

## What this is

The public website for Ultrashift Limited (business transformation consultancy) and its Clarity Lab program page. Vite + React 18 + TypeScript + Tailwind + shadcn/ui. See `README.md` for commands and layout.

## Conventions

- Use the `@/` alias for imports from `src/`.
- Put UI primitives in `src/components/ui/` (shadcn). Put page-level composition in `src/pages/` and reusable sections in `src/components/sections/`.
- Add new routes in `src/components/AnimatedRoutes.tsx`.
- Forms use react-hook-form with zod schemas.
- Run `npm run lint` and `npm run build` before committing.

## Things to leave alone unless asked

- `.lovable/north-star/north-star.md` is the product's north-star metric. Do not delete or edit it without asking.
- The Apps Script endpoint in `src/pages/ClarityLab.tsx` is live. Changing it changes where registrations go.
- Canonical and `og:url` tags point to `ultrashift.lovable.app`. Update them only when the production domain changes.
