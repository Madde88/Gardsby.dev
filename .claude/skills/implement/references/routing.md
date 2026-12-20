<!-- kit version 2026-12-01 -->

# Routing for `/implement`

Planner chooses agents according to the table, and the orchestrator checks the choice against the actual diff (`changed-r<n>.txt`) in step 4. Everything here is a **Default** that Madde88 can change. Gardsby.dev has one part, `web`: the Next.js app in the repository root.

## Path → implementer and reviewers

code-reviewer always reviews. The "Added reviewers" column gives which ones are added.

| Touched path or topic                                                                  | Implementer (owner)                                          | Added reviewers               | Note                                                |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------- | --------------------------------------------------- |
| App source (`app/**`, `components/**`, `lib/**`, `content/**`, `public/**`) with visible UI or flow | `web-implementer`                                  | ui-verifier, then ux-reviewer |                                                     |
| App source without a visible change                                                    | `web-implementer`                                            | —                             |                                                     |
| A form (if `docs/spec.md` adds one), Server Actions, Route Handlers (`app/**/route.ts`), `proxy.ts` or `middleware.ts`, `next.config.*` | `web-implementer` | security-reviewer | Input validation, headers                |
| Any other root file or folder of the app (`src/**`, `styles/**`, `types/**`, `hooks/**`, `instrumentation.ts`, `mdx-components.tsx`, `.nvmrc`, `.gitignore`, `.env.example`, `vercel.json`) | `web-implementer` | — | Not fast track |
| `pnpm-workspace.yaml`, `.npmrc`                                                        | `web-implementer`                                            | security-reviewer             | Not fast track                                      |
| Authentication, tokens, sharing, upload (none in v1)                                   | `web-implementer`                                            | security-reviewer             | `SEC-*`                                             |
| Dependency manifests and lockfiles (`package.json`, `pnpm-lock.yaml`)                  | `web-implementer`                                            | security-reviewer             | Not in parallel with other implementers             |
| `.github/**`                                                                           | `web-implementer`, with the path in its plan area (D-11)     | security-reviewer             | Fast track, but with security-reviewer              |
| `.claude/settings.json`                                                                | no agent: the main session, with Madde88's yes (D-11)        | security-reviewer             | Fast track, but with security-reviewer              |
| `scripts/**`                                                                           | `web-implementer`, with the path in its plan area            | —                             | Code, not fast track                                |
| `.claude/hooks/**`                                                                     | no agent: the main session, with Madde88's yes (D-11)        | security-reviewer             | Code with tests, not fast track                     |
| Root tool configuration (`tsconfig.json`, `eslint.config.mjs`, `prettier.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `postcss.config.mjs`) | `web-implementer` | —          | Fast track. Exact file names set in the scaffold issue |
| `README.md`, command lists, `docs/**` except below                                     | docs-keeper                                                  | —                             | Fast track                                          |
| `AGENTS.md`, `CLAUDE.md`, `.claude/agents/**`, `.claude/skills/**`, `.claude/rules/**` | docs-keeper with an explicit mandate in the brief            | —                             | Fast track. Without a mandate: proposals only       |
| Lint suppressions (`eslint-disable` comments, new ignore entries in `eslint.config.mjs` or `.prettierignore`) | none                                  | —                             | Not allowed; MUST in review                         |
| `docs/spec.md`, `docs/roadmap.md`, `docs/decisions.md`                                 | no agent; the orchestrator applies Madde88's answers (`ask-owner`), docs-keeper proposes | — |                                   |
| Always (except the fast track)                                                         | test-engineer, in parallel with the implementers             | —                             | Only `plan.md` as input                             |
| Always                                                                                 | planner first, docs-keeper last                              | —                             |                                                     |

Madde88's answers to `DECISION NEEDED` are applied only by the orchestrator, per `ask-owner`: in the issue's "Decisions that apply" field, a skill, `docs/spec.md` or `docs/roadmap.md`. No agent applies them.

## Fast track

The fast track applies when **every** file in the actual diff matches one of the rows marked "Fast track" in the table: documentation and configuration, no code and no tests.

- Then only code-reviewer runs. test-engineer, ui-verifier and ux-reviewer are skipped.
- If the diff touches `.github/**` or `.claude/settings.json`, security-reviewer runs too. A dependency manifest or a hook means the fast track does not apply.
- Check (step 2 against the plan's files, step 4 against the actual diff). The output must be empty; otherwise the normal flow applies, even if the plan said fast track. Keep the pattern in step with the fast-track rows:
  ```bash
  grep -vE '^docs/|(^|/)\.claude/(agents|skills|rules)/|^\.claude/settings\.json$|^\.github/|(^|/)(README|CLAUDE|AGENTS)\.md$|^(tsconfig\.json|eslint\.config\.mjs|prettier\.config\.mjs|vitest\.config\.ts|playwright\.config\.ts|postcss\.config\.mjs)$' .implement/<id>/changed-r1.txt
  ```

## Verification

- `kind: ui` journeys: ui-verifier, then ux-reviewer. `kind: cli` journeys: the orchestrator runs the commands in `plan.md`.
- Own budget of 3 verify-fix rounds, separate from the 3 review fix rounds. Fixes by fixer, re-review of the fix by code-reviewer.

## Failing gate → owner

`pnpm check` runs the package scripts one after another; the last lines of `gates.log` name the script that failed.

| Script or task                                          | Owner                                                                                                    |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Format, lint, types, unit or browser tests on app files | `web-implementer`                                                                                        |
| `check:ai-tests` (guard hook and script tests)          | the main session for `.claude/hooks/**` (D-11); `web-implementer` for `scripts/**`                       |
| Acceptance test that seems wrong                        | the implementer writes `TEST WRONG`, the orchestrator sends it to test-engineer                          |
| Comment-length or other style gate                      | the owner of the file                                                                                    |
| Format or AI-file check (`check:ai`) on a file          | the owner of the file according to the table above                                                       |
| Unclear who                                             | the agent whose area the file is in according to `plan.md`; otherwise planner for a line about the owner |

## Parts' skills

The part skill of `web` is `nextjs-rules` in `.claude/skills/nextjs-rules/SKILL.md`, written in the scaffold issue from current docs for the pinned Next.js version (D-08 in `docs/decisions.md`). Until that file exists, every brief says `Parts' skills: none`. Agent files do not list it in `skills:` until it exists; the brief gives the path explicitly (<https://code.claude.com/docs/en/skills.md>).

The orchestrator adds one line per match under "Parts' skills" in the brief, in the form `Read <path> before you change files in the app` (reviewers: `before you review`). A match is decided **only** by the `parts:` line in `## Routing` in `plan.md` (the orchestrator must not read the rest of the plan or the task). The same list applies to all agents in the run, also reviewers, fixer and round 2. An agent gets the lines where it appears in the "Agents" column.

- planner: no lines in the brief. Planner chooses itself according to its agent file and writes `parts:`.
- test-engineer, code-reviewer and fixer: follow `parts:` like all others.
- If the `parts:` line is missing in `## Routing`: send back to planner (as for a missing agent).
- Step 4: if `changed-r<n>.txt` touches a part that is not in `parts:` (against the paths in the table): send back to planner to complete the line. The brief still reads only the line.

| Value in `parts:` | Touched path or topic                                                    | SKILL.md in the brief                                   | Agents                                                                              |
| ----------------- | ------------------------------------------------------------------------ | ------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `web`             | Every path in web-implementer's area except `.github/**` and `scripts/**` | `.claude/skills/nextjs-rules/SKILL.md` (once it exists) | `web-implementer`, ui-verifier, ux-reviewer, security-reviewer, and the three below |

"The three below" are test-engineer, code-reviewer and fixer, who read the part skill when `parts:` names `web`. docs-keeper gets none. Tooling-only tasks (`scripts/**`, `.github/**`, AI files) write `parts: none`.
