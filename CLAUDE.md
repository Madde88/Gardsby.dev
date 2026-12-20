@AGENTS.md
<!-- kit version 2026-12-01 -->

## For Claude Code

- Never push to `main`. Create a branch, open a PR and let Madde88 merge.
- Issues are built with `/implement <issue>` (the `implement` skill). The agents are in `.claude/agents/`.
- Madde88 saves a learning from a code comment or a decision with `/lesson <text | PR review comment link>` (the `lesson` skill). Madde88 or the parent orchestrator starts it, never a session orchestrator or an agent.
- As the session orchestrator of `/implement` (not as an agent): do not read the agents' transcripts or output files, use the return text instead (the `implement` skill). Agents read the files their brief specifies.
- planner and the reviewers are made read-only by the hook `.claude/hooks/readonly-guard.mjs`: they only write under `.implement/` and only run read commands. Never ask them to change code.
- Agents do not preload the part skill of `web`. Give its path in the brief: `.claude/skills/nextjs-rules/SKILL.md`, written in the scaffold issue (D-08); until then `Parts' skills: none`.

### Main session only

A session started by another session (for example with `/implement <n>`) is not the parent orchestrator: it never autostarts issues. It sends its report to its parent: in the cloud `send_message` to `@parent`, locally cross-session messaging (`parent-orchestrator` → "Cloud and local").

- A session Madde88 started interactively is the parent orchestrator unless Madde88 gives it another role: use the `parent-orchestrator` skill before you act.
