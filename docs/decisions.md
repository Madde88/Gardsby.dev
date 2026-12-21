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

## Owner interview, round 1 (2026-12-20)

- D-13 (2026-12-20) Primary audience: clients for small and freelance assignments. Recruiters are a secondary audience, served without any selling or job-seeking signal. Why: owner's answer Q1.
- D-14 (2026-12-20) The person comes first; the company is named in the footer and on the services page. Name: "Madeleine Gardsby" (confirmed in round 2). Title: "System Engineer (Agentic)". Company form: enskild firma. Photo: yes, an AI-generated image. Why: owner's answer Q2.
- D-15 (2026-12-20) Projects shown as gallery cards, no project gets its own in-depth page in v1: K9Tracker, Wedding Guest Gallery, AI-Templates, Hunddagboken, Agility-Course-Designer, Stalljournalen, Gardsby Hundservice. Not shown: BreadCalculator, AI-agent-learning. Why: owner's answer Q3.
- D-16 (2026-12-20) Services: .NET, web and apps, not tied to one technology; the site lists what the owner has built before. No prices in the first version (prices may come later); the call to action is to get in touch. Why: owner's answer Q4.
- D-17 (2026-12-20) Contact by e-mail address only in v1: no contact form, no booking link. Why: owner's answer Q5.
- D-18 (2026-12-20) The owner owns gardsby.dev, DNS at Cloudflare; hosted on the owner's existing Vercel team. Why: owner's answer Q6.
- D-19 (2026-12-20) Own, restrained developer identity, separate from the other Gardsby sites. Pink may be used, and it must look professional. Why: owner's answer Q7.
- D-20 (2026-12-20) Articles: the structure is built now, the site launches with 0–1 article. Why: owner's answer Q8 (changed from "no blog").
- D-21 (2026-12-20) A small first version within 2–3 weeks, then iterate. Why: owner's answer Q9.

## Owner interview, round 2 (2026-12-20)

- D-22 (2026-12-20) Assignments are sold as projects, not by the hour (for example a site for a local business). The site says the owner takes assignments on the side and names no employer; employment appears only in the CV. Why: owner's answers R2.
- D-23 (2026-12-20) Swedish first, built so English can be added later. Why: owner's answer R3.
- D-24 (2026-12-20) No customer segment is excluded. Why: owner's answer R4.
- D-25 (2026-12-20) Services emphasise small, bounded projects; the site does not market large system-development projects. Why: owner's answer R5.
- D-26 (2026-12-20) Several pages: start, services, projects, about, contact. Why: owner's answer R6.
- D-27 (2026-12-20) Contact address kontakt@gardsby.dev, forwarded to the owner's inbox (for example with Cloudflare Email Routing), shown as text. Why: owner's answer R7.
- D-28 (2026-12-20) Recruiter path: a LinkedIn link, a downloadable CV, an about text and the project presentations. No general GitHub link, since most projects are not open source. Why: owner's answer R8.
- D-29 (2026-12-20) Claude helps produce the photo (refined by D-36). Why: owner's answer R9.
- D-30 (2026-12-20) Vercel Web Analytics (cookie-free, no cookie banner). Why: owner's answer R10.
- D-31 (2026-12-20) Colour direction: deep raspberry pink as a sparing accent on a calm light or dark base. Why: owner's answer R11.
- D-32 (2026-12-20) First article: how the owner builds apps with a team of AI agents (AI-Templates). It must not read as vibe coding or AI slop: it shows engineering discipline (plans, tests, reviews, quality gates). Why: owner's answer R12.
- D-33 (2026-12-20) Project cards show an image, a short description (problem, solution, the owner's role), the technology, links to the live site or app stores where they exist, and a code link only for public repos. Claude drafts descriptions and picks images from the owner's repositories; the owner reviews them. Why: owner's answer R13.

## Owner interview, round 3 (2026-12-20)

- D-34 (2026-12-20) A downloadable CV is on the site. Presenting who the owner is and what they have done is fine; the site never says the owner is looking for a new job. Why: owner's answer S1.
- D-35 (2026-12-20) Service cards: a website for a business or association; a small app or app prototype; an AI assistant or automation; improving an existing site or app. Why: owner's answer S2.
- D-36 (2026-12-20) Photo: the owner supplies real photos, which are retouched with AI; the tool is chosen when the photo task is built. Why: owner's answer S3.
- D-37 (2026-12-20) Footer: "Gardsby, enskild firma, godkänd för F-skatt", without the organisation number (for a sole trader it is the personal identity number). Why: owner's answer S4.
- D-38 (2026-12-20) No privacy page in the first version. Why: owner's answer S5.
- D-39 (2026-12-20) About facts so far: trained as a systems developer in 2007; region Göteborg and surroundings, or remote; LinkedIn https://www.linkedin.com/in/madeleine-gardsby/. Anything else in the about text needs the owner's facts. Why: owner's answer S6.
- D-40 (2026-12-20) All seven project cards are approved as edited by the owner; the approved texts and images are in `docs/content-approved/`. K9Tracker shows three screenshots, including the live-tracking satellite map and the dog list, by the owner's choice. Hunddagboken needs new images from the owner. Why: owner's card review.
- D-41 (2026-12-20) A project card without approved images is shown without an image until the owner supplies one; missing images do not block launch. Why: owner's answer.

## Open questions answered (2026-12-21)

The Q-IDs refer to `docs/spec.md` section 19.

- D-42 (2026-12-21) CV (resolves Q-4): the CV is hosted outside git (for example Vercel Blob) and never committed. It is in Swedish and carries no document metadata (author, creator, XMP), no phone number and no home address; contact is via kontakt@gardsby.dev. Why: owner's answer.
- D-43 (2026-12-21) Photo placement (resolves the placement part of Q-1): the photo appears on the about page only. Originals and rejected variants are never committed; only the approved file, without metadata. The retouch tool is chosen when the photo item starts. Why: owner's answer.
- D-44 (2026-12-21) LinkedIn placement (resolves the placement part of Q-5): the LinkedIn link is on the about page and in the footer. Other footer extras remain Q-5. Why: owner's answer.
- D-45 (2026-12-21) Zero articles (resolves Q-7): while no article is published, the navigation link to the articles is hidden and no `/artiklar` route is generated; both appear with the first published article. Why: owner's answer.
- D-46 (2026-12-21) Start and services copy (resolves Q-6): Claude drafts the start-page intro and the four service descriptions only from logged decisions and owner-supplied facts; the owner approves them in the PR. The start page shows no featured projects; it links to `/projekt`. Why: owner's answer.
- D-47 (2026-12-21) Paths and host (resolves Q-9): the paths `/tjanster`, `/projekt`, `/om`, `/kontakt` and `/artiklar` are confirmed; the canonical host is `gardsby.dev`, and `www.gardsby.dev` redirects to it. Why: owner's answer.
- D-48 (2026-12-21) Content policy and analytics (resolves Q-10): the job-phrase list in spec SEC-03 is confirmed; analytics record page views only in v1, with no custom events. Why: owner's answer.
- D-49 (2026-12-21) First article (resolves Q-11 and Q-12): Claude drafts the first article from the AI-Templates repository and the owner approves it; launch does not wait for it. Why: owner's answer.

Not yet decided: Q-2 (further about-page facts) is asked when the about-page item starts; Q-3 and Q-8 are settled with the R-02 prototype.
