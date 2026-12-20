<!-- kit version 2026-12-01 -->

# Sources by stack

Versions change: **re-read the manifests** (`package.json`, `pnpm-lock.yaml`) before you rely on this table, and keep it current at each retro.

Context7 entry point for every row: `resolve-library-id` with the library name, then `query-docs` with the version-specific ID when one exists. Library IDs are not listed because they were not verified; resolve them.

## Pinned today

| Tool    | Version                                   | Where pinned                         | Entry point                                                    |
| ------- | ----------------------------------------- | ------------------------------------ | -------------------------------------------------------------- |
| Node    | `>=22`                                    | `package.json` `engines.node`        | `nodejs.org/docs/latest-v22.x`                                 |
| pnpm    | `10.28.0`                                 | `package.json` `packageManager`      | Context7 "pnpm"                                                |
| Next.js | TBD in the scaffold issue                 | `package.json` `dependencies.next`   | `node_modules/next/dist/docs/`, Context7 "next.js", nextjs.org |
| React, TypeScript, Vitest, Playwright, ESLint, Prettier | TBD in the scaffold issue | `package.json` and `pnpm-lock.yaml` | Context7 with the library name                    |

## Where versions live

| Stack                                | Where the version lives                       | Entry point                                                                              |
| ------------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Next.js, React                       | `package.json` dependencies and the lockfile  | `node_modules/next/dist/docs/` for the installed version, then Context7 "next.js", "react" |
| Vitest, Playwright, ESLint, Prettier | `package.json` and the lockfile               | Context7 with the library name; rule pages at the exact tag on GitHub                    |
| Node, pnpm                           | `package.json` `engines` and `packageManager` | Context7 "node", "pnpm"; nodejs.org for the major version in `engines`                   |

## Claude Code

- Index: `https://code.claude.com/docs/llms.txt`.
- Pages used most: `sub-agents`, `skills`, `hooks`, `settings`, `permissions`, `memory`, `best-practices`, `tools-reference`, `mcp`, `errors`, `agents`, `worktrees`, `cross-session-messaging`, `scheduled-tasks`.
- Fetch as `https://code.claude.com/docs/en/<page>.md`.
