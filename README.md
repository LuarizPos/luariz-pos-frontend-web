# Luariz POS (Frontend)

Web POS for Luariz Software Solutions. Built with React 19, Vite 8, TypeScript, React Router, TanStack Query, and Tailwind CSS.

## Prerequisites

- Node.js (LTS recommended) and [Bun](https://bun.sh/) (used by the project scripts)

## Setup

```bash
bun install
```

Copy environment variables if needed:

```bash
cp .env.example .env
```

Set `VITE_BASEURL_SERVER` to your backend API base URL (for example `http://localhost:5000/v1`).

## Available scripts

From `luariz-pos-frontend-web`:

- `bun run dev` — start the Vite dev server
- `bun run build` — production build to `dist/`
- `bun run preview` — preview the production build locally
- `bun run typecheck` — TypeScript check (`tsc --noEmit`)
- `bun run test` — run Vitest once
- `bun run test:watch` — run Vitest in watch mode
- `bun run lint` — run ESLint on `src`

## Notes

- Do not put secrets in `VITE_*` variables; frontend env values are bundled into the client.
- Backend CORS and API security settings are configured on the server (`luariz-pos-backend-web`). See backend docs and `.env.example` there.
