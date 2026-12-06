# Ultrashift

Marketing and lead-capture website for Ultrashift Limited, a business transformation consultancy. Includes the Clarity Lab program page and registration form.

## Stack

- Vite, React 18, TypeScript
- Tailwind CSS with shadcn/ui (Radix primitives)
- React Router, TanStack Query, react-helmet-async
- Registration form: zod validation, POST to a Google Apps Script Web App (endpoint constant in `src/pages/ClarityLab.tsx`)

## Getting started

Requires Node.js 18+ and npm.

```bash
npm install
npm run dev       # dev server on http://localhost:8080
npm run build     # production build to dist/
npm run lint
npm run preview   # serve the production build locally
```

## Project layout

- `src/pages/`: one file per route
- `src/components/sections/`: homepage sections
- `src/components/layout/`: Header, Footer, Layout
- `src/components/ui/`: shadcn/ui components
- `public/`: static assets

See `CLAUDE.md` for conventions when working on this repo with Claude Code.
