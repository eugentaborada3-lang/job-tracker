# Job Tracker

A kanban board for organizing a job search. Track every application from **Wishlist → Applied → Interview → Offer**, see your response rate, and keep notes, all in one place.

**Live demo:** https://eugentaborada3-lang.github.io/job-tracker/

I built this to manage my own job search as a junior developer. It's also a showcase of how I work: AI-assisted, with typed code, tests and small commits.

## Features
- **Drag & drop** jobs between columns, with mouse, touch, or keyboard (Space to pick up, arrow keys to move)
- **Add, edit, delete** applications, with form validation and undo
- **Follow-up reminders**: set a follow-up date and the card shows whether it's upcoming, due today or overdue
- **Search** company, role and notes, and **filter** by Remote / Hybrid / On-site
- **Stats**: applications sent, in progress, response rate, offers
- **Saved in your browser** (`localStorage`), so there's no account and no server. Your data stays on your device.
- **Export / import** your data as JSON
- **Dark mode**, responsive layout, accessible labels and focus states

## Tech stack
| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript (strict), Tailwind CSS v4 |
| Drag & drop | @dnd-kit/core |
| Build | Vite |
| Tests | Vitest, Testing Library |
| Deploy | GitHub Actions → GitHub Pages |

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173/job-tracker/
npm test           # unit + component tests
npm run build      # production build
```

## Project structure
```
src/
  types.ts            Job / Status types and labels
  lib/jobs.ts         Pure logic: reducer, validation, filters, stats (unit-tested)
  hooks/useJobs.ts    State + localStorage persistence
  components/         Board, JobCard, JobFormModal, StatsBar, Toolbar
```

## How I built it with AI
I used AI coding assistants (Claude Code, Cursor, Codex) as pair programmers:
1. **Plan:** wrote down the features and data model first.
2. **Build:** used AI to scaffold components and explore the dnd-kit API.
3. **Review:** read every change and kept business logic in pure, tested functions so it's easy to verify.
4. **Test:** wrote unit tests for the logic and component tests for the main user flows.

The repo includes instruction files so any of these tools follows the same conventions:
`AGENTS.md` (Codex, Cursor and others), `CLAUDE.md` (Claude Code) and `.cursor/rules/` (Cursor).

## Author
**Eugen Taborada**, AI-assisted junior software developer · Cebu City, Philippines
[Portfolio](https://eugentaborada3-lang.github.io) · [GitHub](https://github.com/eugentaborada3-lang)
