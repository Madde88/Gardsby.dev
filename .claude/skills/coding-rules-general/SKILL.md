---
name: coding-rules-general
description: Shared coding rules for all parts of Gardsby.dev. Use when writing, changing or reviewing code, before adding a dependency, when a value is marked † in the requirements spec, or when unsure where content or logic belongs. Covers naming, small units, error handling, dead code, comments, less is more, pure logic, content as data and dependencies.
---

<!-- kit version 2026-12-02 -->

# Shared coding rules

Gardsby.dev is TypeScript in one Next.js app. Next.js-specific rules live in `nextjs-rules`, written in the scaffold issue (D-08). Where decisions come from and how conflicts are handled: `ask-owner`.

Every rule is written so that a reviewer can answer yes or no. Numbers marked _guideline_ are a **Default**: they may be exceeded with a short justification in the code or the PR report.

## 1. Inviolable rules (from AGENTS.md)

The rules from `AGENTS.md`, each with a check:

| Rule                                                                           | Check                                                                                                                      |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Domain logic lives in pure modules without UI, framework or I/O dependencies   | Imports in the domain module never point at the UI, web framework, ORM or `fetch`                                          |
| A new dependency requires a justification and an exact version                 | The PR text answers the four questions in section 8                                                                        |
| †-values are named constants with the comment `† docs/spec.md <AREA-nn>` | No bare numbers for † in logic or tests (section 6)                                                                        |
| Never invent content                                                           | Every text, claim and link about Madde88, the apps and the services comes from the content files, `docs/spec.md` or a decision |
| No secrets in the repository or client bundles                                 | No key or token in the diff; nothing secret in `'use client'` modules or `NEXT_PUBLIC_` variables                          |
| Never invent business rules                                                    | Every behavior rule in the diff can be traced to a requirement ID or decision. If it cannot: stop and ask, see `ask-owner` |

## 2. Naming

- The name says _what_ it is or does, in the domain's language. Not `data`, `tmp`, `info`, `helper`, `manager`, `utils`.
- Booleans start with `is`, `has`, `can` or `should`. Functions are verbs. Values and types are nouns.
- Put the unit in the name when the type does not state it: `widthM`, `thresholdMs`, `sizePx`, `angleDeg`.
- Do not abbreviate domain words. Follow the language's own conventions (for example C# `I` prefix and PascalCase; TypeScript without an `I` prefix).

## 3. Small units

Enforce with your linter (no baseline: code over a limit is rewritten, not suppressed). _Guideline_ values:

| Limit                 | Value                                                                     |
| --------------------- | ------------------------------------------------------------------------- |
| Function or method    | at most 40 lines, one task                                                |
| Cyclomatic complexity | at most 10                                                                |
| Parameters            | at most 4 (more: an options object or record)                             |
| Nesting               | at most 3 levels, early returns                                           |
| File                  | at most 300 lines; one public type per file where the language expects it |

- If a function cannot be described without "and", split it.
- No boolean flag parameters that switch behavior. Split into two functions or use a named union type.

## 4. Error handling

- **Validate at boundaries** (API requests and responses, incoming JSON, imported files, local storage, URL, user input). A static type is not validation. Inside the domain the code trusts already validated types.
- **Throw clear errors** with the offending value in the message, using the language's specific exception types.
- **Never swallow errors.** An empty `catch`, `catch { return null }` and `.catch(() => {})` are forbidden. Catch only what you can handle, and log or rethrow with context.
- **Expected failures are values, not exceptions**, when the caller is to choose a path (for example validation results). Unexpected failures are exceptions.
- **Silent fallback values are forbidden** when they hide a bug.
- **Logging is structured:** message templates with named values, never interpolated strings. Never log tokens, credentials, connection strings or personal data.
- Async APIs take a cancellation token or abort signal. Never block on async code.

## 5. Units and coordinate systems

The site has no domain units. Dates in the content data are ISO 8601 strings and are formatted only where they are shown. CSS sizes follow `nextjs-rules` once it exists. Never mix units in one expression chain.

## 6. †-values are named constants

A † in the requirements spec means "proposal, not decided". The value must not be hidden as a bare number, so that Madde88 can change it in one place.

- The constant gets a descriptive name, the unit in the name and the comment `† docs/spec.md <AREA-nn>` on the line above or after.
- If the value changes in the spec, the constant and its test follow (the test imports the constant).
- If the ID is missing in the spec: write `† issue #<n>` when the value is in the issue's "Decisions that apply" field, or stop and ask (`ask-owner`).

## 7. Domain logic in pure modules

- **Ownership:** site content lives in the repo (D-03), in the format and place `docs/spec.md` or the scaffold issue sets, apart from the components that render it; pure helpers in `lib/`; rendering in `app/` and `components/`; authoritative validation of any form input on the server (Server Action or Route Handler). No database or own backend in v1 (D-03). No rule is written on both sides.
- **Pure** means: same input gives same output, no I/O, no global mutable state, no hidden clock or randomness. Time and randomness come in as parameters.
- Domain functions take and return plain data, not DOM nodes or UI state.
- Components and endpoints are thin: they read input, call the domain function and show or save the result. Business rules in a component or controller are a MUST in review.
- Every domain module has unit tests (`testing-standards`).

## 8. New dependencies

Before a dependency is added, the PR text (under "Technical choices") must answer:

1. **What does it solve** that cannot be solved with the standard library or existing code in reasonable time? ("It is convenient" is not enough.)
2. **Which alternatives** were considered, including writing it yourself?
3. **Exact version** (no `^`, `~` or `*`), where it is fetched from, and that the license permits your use.
4. **Cost:** transitive dependencies, package size for client code, maintenance status.

Dependencies that need Madde88's decision before they are added (default list, revisable): a CSS or component framework, an animation library, a form library, a mail or spam-protection service, analytics. Mocking libraries need the same justification; write handwritten fakes first.

## 9. Generated code

- None today: the repo has no code generator. Files marked auto-generated (for example `next-env.d.ts`) are never edited by hand.
- When a generator is added, its issue adds the rule, its command and an `Edit` deny rule in `.claude/settings.json`.

## 10. Dead code and comments

**No dead code.** Not checked in: commented-out code, unused functions, exports, parameters, imports and files, `TODO` without a requirement ID or issue number, flags and branches no call reaches, code that exists only for a future stage.

**Comments explain _why_, not _what_.** Write a comment when there is a hidden reason: a requirement ID, an invariant, a browser bug, a decision, a measurement.

- **At most `2` lines per comment, doc comments included**; generated code is exempt. Enforce it with a lint rule or script. More detail belongs in the README or a skill, not in the code.
- Public functions in domain modules have a one-line doc comment stating unit, range and what is thrown.
- Language: code, identifiers, comments, file names and AI files are in English.

## 11. Before you say you are done

- [ ] No bare †-numbers, all constants have `† docs/spec.md <AREA-nn>`
- [ ] No business rule without a requirement ID or decision
- [ ] Domain logic without UI or framework imports, time and randomness as parameters
- [ ] Unit in the name where the type does not state it, no mixed units
- [ ] No empty `catch`, no blocking on async code, no silent fallback values
- [ ] No new dependencies without answers to the four questions (section 8), exact versions
- [ ] No secrets or server-only values in client code
- [ ] No dead code, no commented-out blocks
- [ ] Gates green with no new suppression; comments within the limit (section 12, Q1–Q3)
- [ ] Tests per `testing-standards`, and the gates have been run

## 12. Code quality: less is more

Code a human can read, following modern code standards.

| ID  | Grade  | Rule                                                                                                                    |
| --- | ------ | ----------------------------------------------------------------------------------------------------------------------- |
| Q1  | MUST   | Gates are green with no new suppression for a lint threshold, a modern-syntax rule or the comment rule                  |
| Q2  | MUST   | Comments within the line limit (YAML, ignore files and config: SHOULD)                                                  |
| Q3  | MUST   | No dead or commented-out code                                                                                           |
| Q4  | SHOULD | No abstraction without a second real use (interface with one implementation, pass-through wrapper, option never varied) |
| Q5  | MUST   | No duplicated code or knowledge: a value, string, rule or piece of UI lives in one place and is reused. Before writing a function, component, hook or constant, search for an existing one and reuse it or move it to a shared home; never copy it |
| Q6  | SHOULD | The simplest construct: standard library or language feature before hand-written code                                   |
| Q7  | SHOULD | Modern syntax of the pinned versions (look it up, do not remember it)                                                   |
| Q8  | SHOULD | Names explain; comments only say why                                                                                    |
| Q9  | SHOULD | One level of abstraction per function, early returns                                                                    |
| Q10 | SHOULD | No public API beyond the plan's contract                                                                                |
| Q11 | SHOULD | No speculative generality ("for later")                                                                                 |
| Q12 | SHOULD | A fix or refactor leaves the code smaller or equal, unless it adds required behavior                                    |

Q5 becomes a gate when a duplicate-code detector joins `pnpm check` (`testing-standards` §8); until then review enforces it.

Look up the pinned version's syntax and rules (`docs-lookup`) instead of using what you remember.

## Continue here

| Need                                           | Skill or file                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| Tests, lint exceptions, gates, troubleshooting | `testing-standards`                                                  |
| Next.js-specific rules                         | `nextjs-rules`, `.claude/skills/nextjs-rules/SKILL.md` (from the scaffold issue) |
| Missing decision, Madde88's answers            | `ask-owner`                                                          |
| Current documentation instead of memory        | `docs-lookup`                                                        |
