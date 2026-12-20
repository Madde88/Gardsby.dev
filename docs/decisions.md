# Decision log

Every owner answer is recorded here the moment it is given. Agents read this file first. Agents never make product decisions; they map options and trade-offs, and the owner decides.

Format: `D-<nn> (<YYYY-MM-DD>) <decision>. Why: <reason>.` Defaults chosen by the orchestrator, not the owner, are marked _(default, revisable)_.

## Purpose

- D-01 (2026-12-20) Gardsby.dev is the owner's personal site: who the owner is as a System Engineer / developer, presentations of apps the owner has built, and the services the owner offers. Why: owner's request.

## Stack and layout

- D-02 (2026-12-20) Next.js (App Router) + TypeScript + pnpm, one app in the repository root (no monorepo). Why: owner's choice; simplest layout for a personal site, the kit's pnpm guard works as is. Can become a monorepo later if a .NET API is needed.
- D-03 (2026-12-20) No database or own backend in the first version; content lives in the repo. The database-reviewer agent and persistence placeholders are not installed. Why: owner's choice; add database-reviewer when persistence arrives.

## AI workflow

- D-04 (2026-12-20) The AI workflow comes from the AI-Templates kit (github.com/Madde88/AI-Templates, `templates/`, kit version 2026-12-02), adapted to this repo. Why: owner's request.
- D-05 (2026-12-20) Owner: Madde88. Questions and status to the owner in Swedish; code, comments, AI files, commits and PR reports in English. _(default, revisable)_
- D-06 (2026-12-20) Until the Next.js app exists, the gate `pnpm check` runs only the AI-file check and the guard-hook tests; format, lint, types and unit tests join it in the scaffold issue. `pnpm check:full` adds Playwright later. _(default, revisable)_
- D-07 (2026-12-20) The `next` skill and its ready-issue script, and the SessionStart installer script, are left out for now. Why: few parallel issues at the start; add at the first retro if needed. _(default, revisable)_
- D-08 (2026-12-20) The Next.js part skill (`nextjs-rules`) is written in the scaffold issue, from current docs for the pinned Next.js version, not now. _(default, revisable)_
- D-09 (2026-12-20) Requirement ID format `<AREA>-<nn>`, for example `HOME-01`, `PROJ-03`; cross-cutting areas `SEC-`, `UX-`, `ARCH-`, `PERF-`. Spec in `docs/spec.md`, roadmap in `docs/roadmap.md`, both written after the owner interview. _(default, revisable)_
- D-11 (2026-12-20) Write ownership outside the app: web-implementer also owns the rest of the repository root (config files, `.github/**`) when the plan names the file; `.claude/settings.json` and `.claude/hooks/**` change only in the main session with the owner's yes, because they hold the permissions and the read-only guard. _(default, revisable)_
- D-12 (2026-12-20) Read-only agents may run only the exact gate scripts (`pnpm check`, `check:ai`, `check:ai-tests`, `test`, `check:full`), not `pnpm run <x>`. The default list of dependencies that need the owner's yes stays. _(default, revisable)_
- D-10 (2026-12-20) Limits: max 3 parallel `/implement` runs, comments at most 2 lines, an issue slice at most 1500 changed lines, performance regression limit 25 %. _(default, revisable)_
