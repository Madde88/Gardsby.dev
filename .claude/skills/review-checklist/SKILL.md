---
name: review-checklist
description: 'Review standard for code-reviewer, security-reviewer, ux-reviewer and ui-verifier: the grades MUST/SHOULD/COULD, report format with finding ID, file:line, requirement ID and suggestion, and checkpoints for traceability and invented rules, architecture, tests, code quality, security, UX and accessibility, performance and UI verification.'
---

<!-- kit version 2026-12-01 -->

# review-checklist

The review is done in a fresh context against the diff, `plan.md` and the requirements. The goal is that Madde88 should not have to read every line, and that the review does not lead to overdesign. Therefore only shortcomings that affect correctness or the requirements are flagged as MUST or SHOULD. Everything else is COULD.

## Grades

| Grade      | Means                                                                                                                                                                                                                                                                                                                                                           | Requirement for using the grade                                                                                                                          | Consequence                                                                                 |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **MUST**   | The change is wrong or breaks the requirements: an acceptance criterion does not hold, an invented business rule, a security flaw against the `SEC-*` requirements, data loss, a weakened test, or a breach of an inviolable rule in `AGENTS.md` (for example invented content about Madde88), or a breach of a MUST rule in `coding-rules-general` §12.        | Requirement ID, plan decision or inviolable rule, **and** evidence: file:line, test output, screenshot or a concrete scenario that gives a wrong result. | Must be fixed. Remaining after the last re-review (r4) → PR as a draft.                     |
| **SHOULD** | A real shortcoming against a requirement or correctness that has not yet produced a wrong result: a criterion without a test, an edge case that the criterion covers but the code does not handle, a partially met accessibility requirement, a layer violation (`ARCH-*`), or a breach of a SHOULD rule in `coding-rules-general` §12. | Requirement ID or plan decision, and file:line.                                                                                                          | Fixed by fixer, or reported with a reason under "Not fixed, with reasons" in the PR report. |
| **COULD**  | Everything else: names, structure, style, alternative solutions, improvements without a requirement behind them.                                                                                                                                                                                                                                                | None.                                                                                                                                                    | Optional. fixer takes it only if it is trivial.                                             |

**Rules for grading**

- If you cannot point to a requirement ID, a plan decision (a row under "Decisions that apply" in the issue or `plan.md`), an inviolable rule or a demonstrated fault, the finding is COULD. This applies even if you think it is important.
- No findings is a valid result. Write `Result: MUST 0 · SHOULD 0 · COULD 0` and what you checked. Do not look for something to say.
- A finding that requires a business decision is not a finding but `DECISION NEEDED: <question> — known alternatives: …` (`ask-owner`).
- Do not propose new functionality, new abstractions or new dependencies that the requirements do not require.

## Report format

File: `.implement/<id>/review-<agent>.md` for the initial review (r1); re-reviews are `review-<agent>-r2.md` … `-r4.md` (verification rounds `-v<n>`). ui-verifier uses `ui-verifier.md` (`-v<n>`) with the same finding format. The orchestrator counts the finding lines with `grep`, so the format must be followed exactly.

```markdown
# Review: <agent> · <id> · <r1 | re-review r2…r4>

Basis: <diff file or range>, plan.md[, ui-verifier.md]
Result: MUST <n> · SHOULD <n> · COULD <n>

## Plan conformance (code-reviewer)

| Plan item | Done | file:line |
| --------- | ---- | --------- |

## Findings

- [MUST] cr1-1 · components/ContactForm.tsx:42 · UX-01 · The submit button is 32 px high on mobile. Evidence: <test output or screenshot>
  - What: <the change in one sentence>
  - Where: <every file:line or symbol that changes>
  - How: <one prescribed solution, concrete enough to type; no "or", no options>
  - Verify: <command or test name, and the expected result>
- [SHOULD] cr1-2 · src/domain/chain.ts:88 · REQ-01 · … (same four lines)
- [COULD] cr1-3 · … · — · … → Suggestion: …

## Previous findings (re-review only)

- cr1-1: fixed (src/…:44, test REQ-02 … green)
- [MUST] cr1-2 · … · REQ-01 · … (remaining) (What/Where/How/Verify again, with a new How)

## Clarifications

- cr1-2: <exact instruction> (only as the answer to a `FIX UNCLEAR`)

## Checked, no findings

- <area or requirement ID>: <what and how, e.g. command and outcome>

## Self-check

- <the number of finding lines matches the Result line, etc.>
```

- **Finding ID** = prefix + round + running number: `cr` code-reviewer, `sr` security-reviewer, `ux` ux-reviewer, `uv` ui-verifier. Re-review r2 uses `cr2-1`; a verification fix re-review uses `cv<n>-k`. Examples `sr1-2`, `ux2-1`.
- A MUST or SHOULD finding line = `- [GRADE] <ID> · <file:line> · <requirement ID or rule> · <problem>. Evidence: …` followed by the four indented lines What, Where, How, Verify. A COULD stays on one line: `- [COULD] <ID> · <file:line> · <requirement ID or —> · <problem> → Suggestion: <suggestion>`.
- `## Plan conformance` is a table `plan item | done | file:line`. A deviation from the plan without an amendment is SHOULD; a changed contract is MUST.
- A remaining finding is listed again as a finding line with `(remaining)`, so that the count of MUST shows what is left.
- Do not quote whole code blocks. Point with file:line.

## Fix instructions

A MUST or SHOULD is written so that a junior fixer (Sonnet) can follow it without making a decision.

- **One solution.** `How` names one change, never "or" or a list of options.
- **Exact locations.** `Where` lists every file:line or symbol that changes; the fixer touches nothing else.
- **No decision needed.** If the fix needs an architectural call, you make it (you are the advanced reviewer). If it needs a business rule: `DECISION NEEDED` (`ask-owner`), not a finding.
- **Prefer deletion and simplification.** The fix makes the code smaller or equal unless the finding is missing behavior (Q12).
- **Verify is runnable:** a command or test name and the expected result.

## Re-review

Re-review r2–r4 follows a fix round. It exists to confirm the fix, not to start a new review.

- Check each listed finding ID against its `Verify` and write `fixed` or `(remaining)` with a new How.
- Review only the fix diff (`git diff <shaBeforeFix>..HEAD`) plus the listed IDs.
- An edit outside the `Where` locations is a SHOULD.
- A new defect in the fix diff gets a new ID in the current round.
- Never reopen a COULD that was accepted or declined.
- Answer a `FIX UNCLEAR: <ID>` from the fixer under `## Clarifications`.

## Who reviews what

| Area                                          | code-reviewer | security-reviewer | ux-reviewer      | ui-verifier |
| --------------------------------------------- | ------------- | ----------------- | ---------------- | ----------- |
| Traceability and invented rules               | ✔             |                   |                  |             |
| Correctness and bugs                          | ✔             |                   |                  |             |
| Code quality (§12)                            | ✔             |                   |                  |             |
| Security basics (no security-reviewer routed) | ✔             |                   |                  |             |
| Architecture                                  | ✔             | dependencies      |                  |             |
| Tests                                         | ✔             |                   |                  |             |
| Security                                      |               | ✔                 |                  |             |
| UX and accessibility                          |               |                   | ✔                | measures    |
| Performance                                   | ✔             |                   |                  |             |
| UI verification                               |               |                   | reads the result | ✔           |
| User journeys                                 |               |                   | judges           | runs        |

## Traceability and invented rules

- Every behavior rule in the diff (condition, threshold, default choice, error message that steers the flow) is traceable: it points to a requirement ID in `docs/spec.md`, a decision in the issue or `plan.md` ("Decisions that apply"), or a rule in a skill. A rule without a trace is an **invented rule: MUST**.
- †-values are named constants with the comment `† docs/spec.md <AREA-nn>` (`coding-rules-general`). A †-value as a magic number is SHOULD. A value that lacks † but is not in the requirement is an invented rule.
- Text, claims, links or images about Madde88, the apps or the services that are in no content file, requirement or decision: invented content, MUST.
- A secret or server-only value in client code or a `NEXT_PUBLIC_` variable: MUST.
- Every criterion in `plan.md` is met in the diff or reported. A criterion that is missing entirely is MUST.

## Architecture

- Domain logic in pure modules without dependencies on the UI or framework (`ARCH-*`). New domain logic in the UI layer is SHOULD.
- Server Components by default; `'use client'` only on the smallest component that needs state, effects or browser APIs. A page or layout made a Client Component without need is SHOULD.
- Site content lives where `docs/spec.md` or the scaffold issue puts it (D-03), apart from the components; content hard-coded in a component is SHOULD.
- `lib/` and content files do not import from `app/` or `components/`.
- Few dependencies, exact versions, justification in the plan. A new dependency without justification is SHOULD.
- A change to the shape of the content data updates its schema and every content file in the same diff.
- The contract in `plan.md` (signatures, endpoints, test ids) is followed.

## Tests

- Every acceptance criterion has a test with the requirement ID in the name (`testing-standards`); missing: SHOULD. A new test with the same input and assertion as an existing test at the same or a lower level: SHOULD (delete it, cite both file:lines).
- No tests weakened: removed assertions, `.skip`, `.only`, lowered limits, changed expected values, unjustified lint or analyzer suppression: MUST, except a deletion or merge allowed by `testing-standards` §1.5.
- Setup copied between tests or redefined per file, or a test far larger than its neighbours: SHOULD (`testing-standards` §1.6).
- A bug fix has a test that failed before the fix (see `fixer.md`).
- `SKIPPED` with a reason is reported, never as green.

## Code quality (less is more)

Rules: `coding-rules-general` §12 (Q1–Q12). A breach of Q1–Q3 or Q5 is MUST, the rest SHOULD.

- **Q1** No new suppression. Any suppression file, any new inline lint or analyzer disable, or severity override for a lint threshold, a modern-syntax rule or the comment rule is MUST. An exception the plan's Architecture decisions allow is not a finding. Widening a test-only lint override is MUST.
- **Q2** Comments over `2` lines of text in code are MUST (the gates catch most; check YAML and config files as SHOULD).
- **Q3** Dead or commented-out code is MUST.
- **Q4, Q6** Interface with one implementation, pass-through wrapper, option never varied, hand-written code where the standard library or the language has it.
- **Q5** For every new function, component, hook, type or constant in the diff, search the repo (`git grep` on its name and its core expression) for an existing one; a re-implementation of existing code, or a block copied from it, is MUST with the existing `file:line` as evidence.
- **Q7** Syntax older than the pinned versions allow (check the version with `docs-lookup`, not from memory).
- **Q8–Q9** Names that need a comment, functions mixing levels of abstraction.
- **Q10–Q12** Public API beyond the plan, "for later" code, a fix that grows the code.
- A finding that adds a layer, a wrapper or a comment is not allowed. Skip pure style that a gate or Prettier handles (best-practices: reviewers skip what linters catch).

## Security

One checkable statement per line; the `SEC-*` requirements in `docs/spec.md` add the IDs and limits once it exists.

- No authentication in v1. Login, sessions or tokens without a requirement and a decision are MUST.
- All traffic over HTTPS; security headers and CSP as `docs/spec.md` decides.
- A form (if `docs/spec.md` adds one), Server Actions and Route Handlers: input validated on the server with a schema and length limits, spam protection as `docs/spec.md` decides; user input never reaches HTML, headers or mail unescaped. Missing server validation is MUST.
- No secrets in client bundles: nothing secret in `'use client'` modules or `NEXT_PUBLIC_` variables; server-only modules stay server-only.
- Minimal personal data: the site collects and keeps only what `docs/spec.md` names; nothing personal is logged.
- No uploads in v1.
- No secrets in the diff. No `.env` files checked in. CI actions pinned with a SHA or exact tag.
- No changes that weaken `.claude/settings.json` (deny rules) or `.claude/hooks/readonly-guard.mjs`.

## UX and accessibility

Detailed checkpoints: [references/ux-a11y.md](references/ux-a11y.md). Cite the `UX-*` requirement a finding breaks.

- Interactive targets are at least 44 × 44 px on screen at all zoom levels (WCAG 2.2 target size is a floor of 24 × 24 px; 44 is the touch guideline).
- Visible keyboard focus. Buttons, menus and dialogs can be used with the keyboard. WCAG 2.2 AA for everything except gesture-only surfaces.
- Every drag movement has an alternative without dragging.
- Animations respect `prefers-reduced-motion`.
- Graphics that carry meaning have an accessible name.
- Theme behaviour (light, dark, system) as `docs/spec.md` decides.
- The user sees status while a form sends (if `docs/spec.md` adds one), and a clear result or error.

## Performance

- Measurable budgets are `PERF-*` requirements in `docs/spec.md` (for example Core Web Vitals per page); there are none until the spec sets them.
- Performance findings require measurement or a concrete cause in the code. "Could become slow" is COULD. A regression of more than `25 %` against the baseline is SHOULD, over the absolute limit MUST.

## UI verification (ui-verifier)

- Every visible criterion is run in desktop and mobile view with touch, in each browser engine the project supports, with Playwright starting the app itself.
- Outcome per criterion: PASSED, FAILED or `SKIPPED (<reason>)`, with one screenshot per criterion and project.
- Console errors and page errors are counted and listed. A console error that breaks a criterion is MUST, otherwise SHOULD.
- A failed criterion is MUST. `SKIPPED` is never a pass.
- ui-verifier changes no product code; scripts and images are under `.implement/<id>/ui-verifier/`.

## AI files

If the diff touches `AGENTS.md`, any `CLAUDE.md`, `.claude/**` or the AI-file check script:

- Check the diff against `ai-files` (invoke it with the Skill tool).
- Read the relevant pages of the Claude Code documentation yourself, per `docs-lookup` (`https://code.claude.com/docs/en/<page>.md`, for example `sub-agents`, `skills`, `hooks`, `settings`, `permissions`, `memory`, `best-practices`). Read-only agents use WebFetch (the readonly guard blocks `curl`) and ask for verbatim quotes, because WebFetch summarises by design. Do not rely on earlier summaries or memory.
- Every finding quotes the documentation verbatim with page and section. If the documentation contradicts the file, it is SHOULD or MUST, not COULD.
- Behavior that the documentation does not confirm is tested live (for example `claude -p`) or marked as unverified.
