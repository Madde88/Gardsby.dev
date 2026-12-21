# Roadmap: Gardsby.dev

Status: round 3, 2026-12-21, from `docs/decisions.md` (D-01 to D-49) and `docs/spec.md`. Goal: a small v1 within 2–3 weeks, then iterate (D-21). Each item becomes one GitHub issue (`.github/ISSUE_TEMPLATE/task.yml`, "Roadmap item" = the R-nn ID) built with `/implement`, at most 1500 changed lines and at most 3 runs in parallel (D-10). Requirement IDs refer to `docs/spec.md`.

**Blocks** means the item (or the named criterion) waits for Madde88; **not blocking** means it ships with placeholder content (CONTENT-05) and her content lands in R-13. Missing project images never block (D-41).

## Milestones

| Milestone | Target | Items | Done when |
| --- | --- | --- | --- |
| M0 Foundations | week 1 | R-01 to R-04 | the app builds with all gates green in CI, a prototype is approved, the content model and the approved project content are merged; the owner has connected Vercel (O-07) so PRs get previews |
| M1 Pages | week 2 | R-05 to R-10 | the shell and every v1 page exist, passing the every-route suite on desktop and mobile |
| M2 Launch | week 3 | R-11 to R-14 | gardsby.dev serves the site in production with approved content and the launch checklist passes |
| Post-v1 | after launch | P-01 onwards | each item needs an owner decision before it becomes an issue |

## Dependency order

```text
R-01 scaffold ── R-03 content model ──┬── R-04 project content ─────────────┐
R-02 prototypes (gate) ───────────────┴── R-05 tokens + shell + suite ──┬── R-06 start + contact
                                                                        ├── R-07 services
                                                       R-04 + R-05 ─────┼── R-08 projects
                                                                        ├── R-09 about
                                                                        └── R-10 articles
R-05..R-10 ── R-11 SEO ──────────────────────────────────┐
R-01 ── R-12 analytics, headers, Lighthouse CI ──────────┼── R-14 launch (deploy, domain, checklist)
R-09 ── R-13 remaining owner content ────────────────────┘
```

The design gate: no page item (R-05 to R-10) starts before Madde88 has approved a prototype in R-02. With the 3-run limit, M1 runs R-05 first, then R-06 to R-10 in two waves.

## M0 Foundations

### R-01 Scaffold the Next.js app, the gates and the skill rules

- **Goal:** a contributor can run `pnpm check`, `pnpm test` and `pnpm check:full` on a fresh Next.js app, CI runs `pnpm check` on every PR, and reviewers have the delegated rules.
- **Requirements:** ARCH-01, PERF-03 (baseline).
- **Acceptance summary:** Next.js App Router + TypeScript strict in the root with exact, current stable versions from `docs-lookup` (D-02, D-08); Prettier, ESLint, tsc and Vitest join `pnpm check` beside `check:ai` and `check:ai-tests` (D-06); scripts named exactly `test` and `check:full` (Playwright, desktop and mobile projects); `<html lang="sv">`; a GitHub Actions workflow runs `pnpm install --frozen-lockfile` and `pnpm check` on PRs, actions pinned; `.claude/skills/nextjs-rules/SKILL.md` written from current docs (D-08) and the other skill rules of `docs/spec.md` §17 added, via `ai-files`; `AGENTS.md` Commands and Map updated; first-load JS baseline in the PR report.
- **Depends on:** none.
- **Parts:** web, root/tooling (`.github/**` per D-11, security-reviewer).
- **Owner input:** not blocking (Madde88 approves the new dependencies in the PR, D-12).
- **Note:** if over 1500 changed lines without the lockfile, split the skill rules into R-01b.

### R-02 Design direction: prototypes and approval (gate)

- **Goal:** Madde88 picks the visual direction from 2–3 proposals before any page is built.
- **Requirements:** BRAND-01 (and Q-3, Q-8).
- **Acceptance summary:** 2–3 static prototypes of the start page and the projects gallery on mobile and desktop, each with deep raspberry pink as a sparing accent on a calm base, at least one light and one dark (Q-8); the gallery shows K9Tracker (three images), a card without images (D-41) and every status label (Q-3); each lists its colour tokens, fonts, mobile navigation pattern and the contrast of every text pair; screenshots per option in the question to Madde88 (`ask-owner`); the chosen option, its accent rules and the Q-3 and Q-8 answers recorded in `docs/spec.md`. The PR contains only the spec decision; the prototypes are a private artifact linked in the PR.
- **Depends on:** none (static prototypes; runs in parallel with R-01).
- **Parts:** root/tooling.
- **Owner input:** **blocks** (O-05).

### R-03 Content model, site content and content-policy scan

- **Goal:** all copy lives in typed, validated, locale-keyed content files, so pages only render data, and one scan guards the positioning and privacy rules.
- **Requirements:** CONTENT-01, CONTENT-04, CONTENT-05, CONTENT-06, SEC-03, TONE-01, TONE-03.
- **Acceptance summary:** types for Site, Profile, Service and Article with `sv` required and `en` optional; build-time validation naming file and field (missing field, bad URL, duplicate slug, missing image); placeholder marker failing production builds; the content-policy scanner with its pattern table (job phrases confirmed, D-48; the other patterns †) and a hit and miss test per pattern (this item writes the scanner; later items only keep it green); Site, Profile and Service files with the known facts (D-14, D-27, D-35, D-37, D-39, D-40 labels), `[ÄGARE]` for owner content, and drafted microcopy (labels, page titles and descriptions, 404 text) listed for Madde88 (O-11); never text from `.implement/research/`.
- **Depends on:** R-01.
- **Parts:** web (`content/`, `lib/`).
- **Owner input:** not blocking.

### R-04 Project content from the approved file

- **Goal:** the seven approved projects are available to the gallery from one source.
- **Requirements:** PROJ-06, PROJ-08 (status validation), PROJ-01 (exclusion validation), SEC-07.
- **Acceptance summary:** project data read directly from `docs/content-approved/projects.json` (or generated from it), with a unit test of the mapping and that each listed image exists; the approved images available to the app as delivered (no stripping needed, checked in review round 1) and resized by the image pipeline; a metadata test over `public/` images (this item writes it); a gate check that no PDF is committed (D-42); D-15 exclusion and status validation; alt texts drafted and listed for Madde88's approval in the PR.
- **Depends on:** R-03.
- **Parts:** web (`content/`, `lib/`, `public/`).
- **Owner input:** not blocking (alt-text approval happens in the PR).

## M1 Pages

Every page item adds its route to the every-route suite from R-05 (axe, 320 px, keyboard, header and footer, requests, cookies, no form); it does not write its own copy of those tests.

### R-05 Design tokens, site shell and every-route suite

- **Goal:** every page shares the approved look, header, footer and 404 page, and one suite checks the cross-cutting floors on every route.
- **Requirements:** BRAND-03, SITE-01, SITE-03, SITE-05, UX-01, UX-02, SEC-02, SEC-05.
- **Acceptance summary:** tokens from the approved prototype in one file with the raw-colour lint rule active; a tested contrast module; header with name and four links, mobile navigation at 320 px, `aria-current`, an articles link only while an article is published (D-45); footer with the exact D-37 line and the LinkedIn link (D-44); skip link; Swedish 404 returning status 404; self-hosted fonts; the every-route Playwright suite (this item writes it), run on a local `next start` build, green on the shell routes.
- **Depends on:** R-01, R-02, R-03.
- **Parts:** web.
- **Owner input:** not blocking (Q-5 footer extras can come later).
- **Note:** if over 1500 lines, split the suite into R-05b.

### R-06 Start and contact pages

- **Goal:** a client sees at once who Madeleine is and what she offers, and can write to kontakt@gardsby.dev without a form.
- **Requirements:** HOME-01, HOME-02, HOME-03, CONTACT-01, CONTACT-02.
- **Acceptance summary:** `h1` name and title; intro from the profile file; one primary CTA to `/kontakt`; body links to services and projects; no featured projects (D-46); the address as text and `mailto:` link; no form, booking link, phone or other address (suite and scan).
- **Depends on:** R-05.
- **Parts:** web.
- **Owner input:** not blocking (Claude drafts the intro for approval, D-46; it lands in R-13).

### R-07 Services page

- **Goal:** a client sees the four kinds of small, bounded project she takes on.
- **Requirements:** SERV-01, SERV-03, SERV-06, TONE-03.
- **Acceptance summary:** four cards in D-35 order; on-the-side, project-based statement; company name; technology statement with a link to `/projekt`; CTA to `/kontakt`; no price or hourly rate (scan).
- **Depends on:** R-05.
- **Parts:** web.
- **Owner input:** not blocking (Claude drafts the service copy for approval, D-46; it lands in R-13).

### R-08 Projects gallery

- **Goal:** a visitor sees the seven approved projects with problem, solution, role, technology, status and images.
- **Requirements:** PROJ-01, PROJ-03, PROJ-04, PROJ-08.
- **Acceptance summary:** seven cards with approved titles in file order; no `/projekt/<slug>` pages (404); title, three parts, technologies and status label on each card; images with alt for K9Tracker and Wedding Guest Gallery, no image and no empty frame on the others (D-41); several images per the approved prototype (Q-3); no live links; a code link only on AI-Templates; no GitHub profile link.
- **Depends on:** R-04, R-05.
- **Parts:** web.
- **Owner input:** not blocking (cards approved, D-40; Q-3 settled in R-02).

### R-09 About page

- **Goal:** a client or recruiter learns who Madeleine is and finds LinkedIn, the CV and the projects.
- **Requirements:** ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04.
- **Acceptance summary:** `h1` name, title and photo slot with alt (placeholder until R-13); the D-39 facts; LinkedIn link with the exact URL and a link to `/projekt`; about text from the profile file; the CV link to the file hosted outside git (D-42).
- **Depends on:** R-05.
- **Parts:** web.
- **Owner input:** Q-2 is asked when this item starts; the hosted CV (O-04) **blocks** ABOUT-04 only; the rest is not blocking.

### R-10 Article structure

- **Goal:** articles can be published as content files without new code.
- **Requirements:** ART-01, ART-02, ART-03, ART-04.
- **Acceptance summary:** list newest first; static article pages with `h1`, `<time>`, the body elements and article meta tags; drafts excluded from production, list and sitemap; with zero published articles no `/artiklar` route and no navigation link (D-45); tested with fixture articles only.
- **Depends on:** R-05.
- **Parts:** web.
- **Owner input:** not blocking (zero-article behaviour decided, D-45).

## M2 Launch

### R-11 SEO metadata, share images, sitemap and robots

- **Goal:** each page is findable and shares well.
- **Requirements:** SEO-01, SEO-03, SEO-04.
- **Acceptance summary:** unique Swedish title and description and a canonical URL on `https://gardsby.dev` per page (D-47); sitemap with all public routes and published articles; robots allowing production; default share image in the approved design; `og:*` tags on every page.
- **Depends on:** R-06 to R-10.
- **Parts:** web.
- **Owner input:** not blocking (canonical host decided, D-47).

### R-12 Analytics, security headers and Lighthouse CI

- **Goal:** page views are counted without cookies, responses carry the security headers, and CI fails on a performance budget miss.
- **Requirements:** ANALYTICS-01, SEC-04, PERF-02.
- **Acceptance summary:** Vercel Web Analytics in production builds only, page views only with no custom events (D-48); the SEC-04 headers and static-site CSP in the Next.js config or `vercel.json`, with a configuration test (the `curl -I` check is in R-14); the analytics path checked against the CSP with `docs-lookup`; a Lighthouse CI job against `next start` with the † budgets (a new dev dependency with justification).
- **Depends on:** R-01; R-05 for routes to measure.
- **Parts:** web, root/tooling (`.github/**`, security-reviewer).
- **Owner input:** not blocking for the code; O-09 before data shows.

### R-13 Remaining owner content

- **Goal:** every placeholder is replaced with owner-approved text, the photo and the CV.
- **Requirements:** ABOUT-01, ABOUT-02, ABOUT-04, HOME-02, SERV-01, CONTENT-05, CONTENT-06, TONE-01, TONE-02, SEC-07.
- **Acceptance summary:** no `[ÄGARE]` marker left (a production build passes); every changed field listed for Madde88 with its source; the approved photo on the about page only, retouched with the tool chosen in Q-1, without metadata (originals and variants never committed, D-43); the CV uploaded outside git per D-42, with its metadata check in the PR report (SEC-07); about text; the intro and service texts drafted by Claude and approved by Madde88 (D-46); the approved microcopy (O-11); if over 1500 lines, split per page.
- **Depends on:** R-06 to R-09; O-01, O-02, O-04, O-10, O-11.
- **Parts:** web (`content/`, `public/`).
- **Owner input:** **blocks** (Q-1 retouch tool, Q-2, the CV from O-04, approval of the D-46 drafts).

### R-14 Deploy, domain and launch checklist

- **Goal:** v1 is live at gardsby.dev and meets the spec.
- **Requirements:** HOST-01, HOST-02, SEO-03 (preview noindex), SEC-04 (live headers), CONTACT-03, UX-01, PERF-02, TONE-02.
- **Acceptance summary:** production deployment from `main`, a preview URL on a PR and the Node version recorded; domain attached, `curl -I` shows HTTPS and the permanent redirects from `http://` and `www.gardsby.dev` to `https://gardsby.dev` (D-47); preview not indexable (verify the Vercel default first); `curl -I` shows every SEC-04 header and the console shows no CSP errors; `pnpm check:full` and Lighthouse CI green on `main`; axe clean on production; the owner confirms a test e-mail to kontakt@gardsby.dev arrived (O-06) and reads every page for job signals and employer names (TONE-01, TONE-02). Missing project images do not block (D-41).
- **Depends on:** R-11, R-12, R-13; O-06, O-07, O-08.
- **Parts:** root/tooling (checklist in the PR report).
- **Owner input:** **blocks** (O-06, O-08, final review).

## Owner tasks

Madde88's own tasks, not issues for agents. Photos, the CV and images are delivered outside git, through a channel Madde88 chooses (for example a private file share); agents commit only the approved, metadata-free image files, and the CV is never committed (D-42).

| ID | Task | Unblocks |
| --- | --- | --- |
| O-01 | Deliver the real photos to retouch (D-36), choose the retouch tool (Q-1) and approve a variant | R-13 (ABOUT-01) |
| O-02 | Supply the about facts beyond D-39 (Q-2, asked when R-09 starts) | R-13 (ABOUT-02) |
| O-03 | Deliver new Hunddagboken images (D-40) | P-10 (after launch, D-41) |
| O-04 | Deliver the CV per D-42 (Swedish; no document metadata, phone number or home address; contact via kontakt@gardsby.dev) for upload outside git | R-09 (ABOUT-04), R-13 |
| O-05 | Choose one design prototype, answering Q-3 and Q-8 | R-02, then R-05 and every page item |
| O-06 | Set up Cloudflare Email Routing so kontakt@gardsby.dev forwards to the private inbox, and send a test message | R-14 (CONTACT-03) |
| O-07 | Connect the Vercel project on the existing team to the repository (week 1, for previews) | M0 previews, R-14 (HOST-01) |
| O-08 | Add gardsby.dev and www.gardsby.dev in Vercel and the DNS records at Cloudflare, with `gardsby.dev` as the canonical host (D-47) | R-14 (HOST-02) |
| O-09 | Enable Web Analytics on the Vercel project | R-12 data, R-14 |
| O-10 | Approve the start and service copy Claude drafts (D-46) and read the whole site before launch | R-13, R-14 |
| O-11 | Approve the microcopy list (labels, page titles and descriptions, 404 text) drafted in R-03 | R-13, R-11 |

## Open questions and what they unblock

| Question | Unblocks |
| --- | --- |
| Q-1 retouch tool | R-13 |
| Q-2 about facts (asked when R-09 starts) | R-13 |
| Q-3 several images, live/beta labels | R-02 → R-08 |
| Q-5 footer extras | R-05 footer extras (optional) |
| Q-8 base colour | R-02 |

Resolved on 2026-12-21: Q-4 (D-42), the placement part of Q-1 (D-43), the LinkedIn part of Q-5 (D-44), Q-7 (D-45), Q-6 (D-46), Q-9 (D-47), Q-10 (D-48), Q-11 and Q-12 (D-49).

## Post-v1

None becomes an issue before Madde88 decides its scope.

| ID | Item | Source |
| --- | --- | --- |
| P-01 | First article on building apps with AI agents: Claude drafts it from the AI-Templates repository, Madde88 approves it; launch does not wait for it | D-20, D-32, D-49 |
| P-02 | English version under `/en` | D-23, CONTENT-04 |
| P-03 | Prices on the services page | D-16 |
| P-04 | Project detail pages | D-15 (cards only in v1) |
| P-05 | Contact form or booking link | D-17 (e-mail only in v1) |
| P-06 | Privacy page, if a later feature needs one | D-38 (none in v1) |
| P-07 | Hash-based CSP without `'unsafe-inline'` | SEC-04 |
| P-08 | Analytics custom events | D-48 (page views only in v1) |
| P-09 | A .NET API, with a move to a monorepo | D-02, D-03 |
| P-10 | Hunddagboken images on its card | D-40, D-41, O-03 |
| P-11 | Field Core Web Vitals (for example Vercel Speed Insights, a separate product) | needs an owner decision (D-30 covers Web Analytics only) |
