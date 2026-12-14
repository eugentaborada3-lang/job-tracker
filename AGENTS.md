# Job Tracker: instructions for AI coding agents

This file is read by Codex, Cursor and other agents. Claude Code reads it through `CLAUDE.md`.

## Project
A kanban board for tracking job applications. It's a client-side app with no backend: data lives in `localStorage`.
It's deployed to GitHub Pages at https://eugentaborada3-lang.github.io/job-tracker/.

## Stack
- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 (configured in `src/index.css`, no `tailwind.config.js`)
- `@dnd-kit/core` for drag & drop, `lucide-react` for icons
- Vitest + Testing Library for tests

## Commands
- `npm run dev`: start the dev server
- `npm test`: run all tests (must pass before committing)
- `npm run typecheck`: type-check (must pass before committing)
- `npm run build`: production build

## Structure
- `src/types.ts`: `Job`, `Status`, `WorkType` and status labels and colors
- `src/lib/jobs.ts`: **pure logic**: reducer, validation, filtering, stats, import. Keep it free of React and of side effects.
- `src/hooks/`: `useJobs` (state + persistence) and `useTheme`
- `src/components/`: UI components (`Board`, `JobCard`, `JobFormModal`, `StatsBar`, `Toolbar`)

## Rules
- Put business logic in `src/lib/` with unit tests in a `*.test.ts` next to it.
- Every state change goes through `jobsReducer`. Don't mutate state.
- Style with Tailwind classes. Shared button and input styles are in `@layer components` in `src/index.css`.
- Support dark mode (`dark:` variants) and keyboard users (labels, `aria-*`, visible focus).
- Keep components small and typed. No `any`.
- Don't add a dependency without a clear reason.
- Commit messages follow Conventional Commits, e.g. `feat: add salary filter`.
