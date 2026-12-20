<!-- kit version 2026-12-01 -->

# Gardsby.dev

Madde88's personal site as a System Engineer: who Madde88 is as a developer, presentations of the apps Madde88 has built and the services Madde88 offers, for visitors who may hire or work with Madde88. One part, `web`: a Next.js (App Router, TypeScript) app in the repository root, without a database or own backend in the first version (`docs/decisions.md` D-02, D-03).

## Read first

- `docs/decisions.md`: the binding decisions, recorded as Madde88 gives them.
- The issue and `plan.md` carry the task's decisions ("Decisions that apply"). `docs/spec.md`, `docs/roadmap.md` and the skills are the source of truth. The spec and roadmap are written after the owner interview; until they exist, an issue cites `docs/decisions.md` instead.
- Read only the requirement IDs in `docs/spec.md` that the task concerns.

## Inviolable rules

- **Never push to `main`. All work goes through a branch and a PR, and only Madde88 merges.**
- Never invent business rules. If a decision is missing: stop and ask Madde88 (the `ask-owner` skill).
- † values in the requirements spec become named constants with the comment `† docs/spec.md <AREA-nn>`.
- New dependencies require a justification and an exact version.
- Domain logic lives in pure modules with unit tests, with no dependencies on the UI.
- Never invent content: text about Madde88, the apps and the services comes from `docs/spec.md`, the content files or Madde88. Why: the site speaks in Madde88's name (D-01).
- No secrets in the repository or in client bundles, and no personal data stored beyond what `docs/spec.md` allows. Why: a public site that speaks in Madde88's name (D-01, D-03).

## Workflow

- A session Madde88 started interactively is the parent orchestrator unless Madde88 gives it another role. Small things: it asks Madde88 every time before doing them itself. Everything else runs through `/implement`.
- Flow: plan (planner, Opus) → implement (Sonnet implementers, test-engineer) → review (code-reviewer, Opus; security-reviewer when relevant) → fix (fixer, Sonnet) → re-review, at most 3 fix rounds → verify user journeys (ui-verifier, ux-reviewer) → PR (docs-keeper).
- Subagents: follow your agent file and brief. The orchestrator rules do not apply to you.
- Delete version-controlled files with `git rm` on a branch without asking: Madde88 approves every change to them in the PR. Untracked or ignored files (`.implement/`, `.env`) cannot be restored from git and still need a yes.
- Look up current documentation before relying on memory (`docs-lookup`).
- Before changing an AI file, use the `ai-files` skill.
- Less is more: small units, comments at most 2 lines, modern syntax. Enforced by `pnpm check` and review (`coding-rules-general` §12).

## Map

| Part  | Path                        | Package       | Status                                | Instructions                                                      |
| ----- | --------------------------- | ------------- | ------------------------------------- | ----------------------------------------------------------------- |
| `web` | repository root (`app/`, …) | `gardsby.dev` | planned (scaffolded in its own issue) | this file; part skill `nextjs-rules`, written in the scaffold issue |

## Commands

- `pnpm install --frozen-lockfile`
- `pnpm check`: all gates. Today `pnpm check:ai` and `pnpm check:ai-tests`; format (Prettier), lint (ESLint), types (tsc) and unit tests (Vitest) join in the scaffold issue (D-06)
- `pnpm check:ai`: check of the AI files
- `pnpm check:ai-tests`: the guard-hook and check-script tests
- `pnpm check:full`: the gate, then the Playwright tests (desktop and mobile); added in the scaffold issue
- `pnpm test`: the unit tests; the script exists from the scaffold issue on

Other commands (dev server, build) are added in the scaffold issue.

## Conventions

- Requirement IDs have the form `<AREA-nn>`, for example `HOME-01` or `PROJ-03`; cross-cutting areas `SEC-`, `UX-`, `ARCH-` and `PERF-` (D-09). They appear in test names, commits and PRs.
- Everything in the codebase is English: code, comments, AI files, file names, commits and PR reports. Questions to Madde88 are written in Swedish, and so is other text to Madde88 (status, summaries), but common development terms stay in English: branch, commit, push, merge, pull request (PR), issue, review.

## Definition of done

- The gates are green (`pnpm check`), or `SKIPPED` with a reason in the PR report.
- The acceptance tests for the task's requirement IDs exist and are green.
- The PR report follows `.github/pull_request_template.md`: the upper part passes the length check and the review results are under `## Details` (`git-pr-conventions`).
