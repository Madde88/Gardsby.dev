# Requirements spec: Gardsby.dev v1

Status: round 3, 2026-12-21, from `docs/decisions.md` (D-01 to D-49). Later decisions override earlier ones where they conflict (section 18). The site copy is Swedish (D-23); this spec is English (`AGENTS.md`).

## How to read this spec

- Each requirement has an ID (`<AREA>-<nn>`, D-09), a statement, a source and an acceptance criterion. Test names start with the ID (`testing-standards` §3). IDs are stable: a merged requirement leaves a gap (changelog, section 20).
- **Source** names the decision (`D-nn`). `Default` means a technical baseline the owner has not decided explicitly; it applies until Madde88 says otherwise (`ask-owner`).
- **†** marks a proposed value that is not decided. Code uses it as a named constant with the comment `† docs/spec.md <AREA-nn>`.
- _Assumed_ marks something used but not explicitly decided. _[unverified]_ marks a fact not checked against a primary source.
- **Q-n** refers to "Open questions" (section 19). Never invent an answer to a Q-n; if a task needs it, write `DECISION NEEDED`.
- Content only the owner can supply is written here as `‹OWNER: …›`. It never appears in site copy; content files use the placeholder marker of CONTENT-05.
- Generic web, accessibility and Next.js practice is not repeated here; it lives in the skills (section 17).

## 1. Purpose and audiences

Gardsby.dev is Madeleine Gardsby's personal site as a System Engineer: who she is as a developer, the apps she has built and the services she offers (D-01). The person comes first; the company is secondary (D-14).

| Audience | What they need | Source |
| --- | --- | --- |
| Primary: clients for small, bounded projects (businesses, associations, anyone; no segment excluded) | What she builds, proof from earlier projects, a way to get in touch | D-13, D-22, D-24, D-25 |
| Secondary: recruiters | About text, project presentations, LinkedIn and a downloadable CV, without any selling or job-seeking signal | D-13, D-28, D-34 |

The positioning rules in section 4 apply to every page.

## 2. Pages and routes

v1 has five pages (D-26), the article structure (D-20) and a 404 page. The route paths are confirmed (D-47); Swedish routes have no locale prefix (CONTENT-04). The article routes exist only once an article is published (D-45, ART-04).

| Page | Path | Requirements |
| --- | --- | --- |
| Start | `/` | HOME-* |
| Services | `/tjanster` | SERV-* |
| Projects | `/projekt` | PROJ-* |
| About | `/om` | ABOUT-* |
| Contact | `/kontakt` | CONTACT-* |
| Article list | `/artiklar` | ART-* |
| Article | `/artiklar/<slug>` | ART-* |
| Not found | any unknown path | SITE-05 |

## 3. Site shell (SITE)

- **SITE-01** Every page has a header with the name "Madeleine Gardsby" linking to `/` and navigation links to services, projects, about and contact, with `aria-current="page"` on the current one; the navigation works by keyboard and touch from 320 CSS px wide, in the mobile pattern of the approved prototype (BRAND-01). Labels come from the site content file (example labels, not approved copy: "Tjänster", "Projekt", "Om", "Kontakt"). A link to `/artiklar` appears only while at least one article is published (D-45, ART-04). _Source: D-14, D-26, D-45._ Acceptance: the every-route suite (section 17) finds the header, the four links with the right targets and `aria-current` on exactly the current one; on the mobile project every link is reached and activated by keyboard and by tap; with zero published fixture articles no link to `/artiklar` exists, with one it does.
- **SITE-03** Every page has a footer containing exactly "Gardsby, enskild firma, godkänd för F-skatt" and a link to `https://www.linkedin.com/in/madeleine-gardsby/`. Other footer extras follow Q-5. _Source: D-14, D-37, D-44._ Acceptance: the every-route suite finds the exact string and a link with exactly that `href` in the footer; SEC-03 covers identity numbers.
- **SITE-05** An unknown path returns HTTP 404 with a Swedish not-found page in the site shell with a link to `/`. _Source: D-26, Default._ Acceptance: a request to an unknown path returns 404 and the page links to `/`.

## 4. Positioning (TONE)

- **TONE-01** No page says or implies that the owner is looking for a job or is open to employment. _Source: D-13, D-34._ Acceptance: the content-policy scan (SEC-03) finds no job phrase; the owner reviews all copy in the PR.
- **TONE-02** No page names an employer; employment appears only in the CV. _Source: D-22._ Acceptance: owner review of every content PR; no list of names is kept in the repository.
- **TONE-03** The site says the owner takes assignments on the side, sold as projects, not by the hour; it markets small, bounded projects, not large system-development projects; no prices appear and the call to action is to get in touch. _Source: D-16, D-22, D-25._ Acceptance: SERV-03 renders the statement; the content-policy scan finds no hourly rate and no price; the owner reviews service and start-page copy in the PR.

## 5. Start page (HOME)

- **HOME-01** The start page's `h1` is "Madeleine Gardsby", followed directly by the title "System Engineer (Agentic)". _Source: D-14._ _Assumed:_ the name is the `h1` (as on the about page). Acceptance: a test reads the `h1` and the title on `/`.
- **HOME-02** The start page has a short intro from the profile content file. Claude drafts it only from logged decisions and owner-supplied facts, and the owner approves it in the PR (D-46). _Source: D-22, D-25, D-46._ _Assumed:_ its subject is the kind of projects she takes on. Acceptance: the intro rendered on `/` equals `profile.intro.sv`; the PR that sets it lists the field and its sources under "Questions for Madde88" (CONTENT-06).
- **HOME-03** The start page has one primary call to action to `/kontakt` and body links to `/tjanster` and `/projekt`; it shows no featured projects (D-46). _Source: D-13, D-16, D-26, D-46._ _Assumed:_ the CTA targets the contact page (not `mailto:`), and the body link to `/tjanster` exists. Acceptance: a test finds exactly one primary CTA with `href="/kontakt"`, body links to both pages and no project card on `/`.

The start page shows no photo (D-43, ABOUT-01) and no featured projects (D-46).

## 6. Services page (SERV)

- **SERV-01** The services page shows exactly four service cards, each with title and short description from the services content file, in this order: a website for a business or association; a small app or app prototype; an AI assistant or automation; improving an existing site or app. Claude drafts the card copy only from logged decisions and owner-supplied facts, and the owner approves it in the PR (D-46). _Source: D-35, D-46._ _Assumed:_ display order = D-35 order. Acceptance: a test reads four cards in that order with title and description equal to the content entries; the PR that sets the copy lists the fields and their sources under "Questions for Madde88" (CONTENT-06).
- **SERV-03** The page states that assignments are taken on the side, sold as projects (TONE-03); names the company "Gardsby, enskild firma"; and says the services span .NET, web and apps without being tied to one technology, with a link to `/projekt` as evidence. _Source: D-14, D-16, D-22._ Acceptance: the three statements from the content file and a body link to `/projekt` are rendered on `/tjanster`.
- **SERV-06** The page has a call to action to `/kontakt` after the cards. _Source: D-16._ _Assumed:_ position after the last card. Acceptance: a link to `/kontakt` follows the last card in DOM order.

## 7. Projects page (PROJ)

The single source for project content is `docs/content-approved/projects.json`, with images in `docs/content-approved/images/<id>/` (D-40). The app reads that file directly or generates its content from it, so there is one source. The drafts in `.implement/research/projects.md` are not authoritative and are never used.

- **PROJ-01** The projects page shows a gallery of cards for exactly the seven projects of D-15, with the titles and in the order of the approved file; no project has its own page in v1; BreadCalculator and AI-agent-learning never appear. _Source: D-15, D-40._ Acceptance: a test finds seven cards with the approved titles in file order; a request to `/projekt/<any slug>` returns 404; validation rejects the ids or titles `breadcalculator` and `ai-agent-learning` (case-insensitive).
- **PROJ-03** Each card shows the title, the three description parts (problem, solution, role), the technologies (`tags`) and its approved images, each with alt text. A card without approved images shows no image until the owner supplies one (D-41); how several images are shown follows the approved prototype (Q-3). _Source: D-33, D-40, D-41._ Acceptance: a test checks every card for title, three parts and at least one technology, and every rendered image for non-empty alt; a card with no images renders no `img` and no empty frame.
- **PROJ-04** A card links to a live site or app store only when the approved `link` is set, and to code only when the approved `codeLink` is set (only AI-Templates, the one public repo); no general GitHub profile link appears anywhere. _Source: D-28, D-33, D-40._ Acceptance: with the approved file, no card has a live link and only AI-Templates has a code link; a fixture with `link` set renders exactly that link.
- **PROJ-06** Project texts, tags, status, links and images come only from `docs/content-approved/`; a later change needs the owner's approval in its PR. Image alt texts are not in the approved file: they are drafted in R-04 and approved by the owner in that PR. _Source: D-01, D-33, D-40._ Acceptance: a unit test of the mapping from the approved file to the card data, and that every listed image file exists; images are used as delivered (they carry no EXIF, checked in review round 1) and resized by the image pipeline.
- **PROJ-08** Each card shows its status label: `live`, `beta`, `dev` ("under utveckling") or `private` ("privat projekt"); labels come from the site content file, and the `live` and `beta` labels follow Q-3. _Source: D-40._ Acceptance: a fixture card per status renders its label; validation rejects any other status.

## 8. About page (ABOUT)

- **ABOUT-01** The about page shows the owner's name as `h1`, her title, and her photo with alt text: a real photo of her, retouched with AI (D-36), `‹OWNER: photo›`. The photo appears on the about page only; only the approved file, without metadata, is committed, never originals or rejected variants (D-43). The retouch tool is Q-1. _Source: D-14, D-29, D-36, D-43._ Acceptance: a test finds the `h1`, the title and the photo `img` with non-empty alt from the profile file; the every-route suite finds the photo `src` on `/om` and on no other route; SEC-07 checks its metadata.
- **ABOUT-02** The page states the D-39 facts (trained as a systems developer in 2007; works in the Göteborg region and surroundings, or remotely); any further about text comes only from facts the owner supplies, `‹OWNER: about text›` (Q-2). _Source: D-39._ Acceptance: the page contains `profile.trainedYear` (2007) and the region text; the PR adding more text cites the owner's message.
- **ABOUT-03** The page links to `https://www.linkedin.com/in/madeleine-gardsby/` and to `/projekt`; the LinkedIn link is also in the footer (SITE-03). _Source: D-28, D-39, D-44._ Acceptance: a test finds both links on `/om` with exactly these targets.
- **ABOUT-04** The page offers the CV for download from a file hosted outside git (for example Vercel Blob), never committed. The CV is in Swedish and carries no document metadata (author, creator, XMP), no phone number and no home address; its contact address is `kontakt@gardsby.dev` (D-42). _Source: D-28, D-34, D-42._ Acceptance: a test finds a CV link on `/om` whose `href` equals the profile `cv.url`, an absolute `https:` URL to the hosted file and not a path served from the repository's `public/` folder; SEC-07 checks that no PDF is committed and the hosted file's metadata.

## 9. Contact (CONTACT)

- **CONTACT-01** The contact page shows `kontakt@gardsby.dev` as visible text, which is also a `mailto:` link. _Source: D-27._ The `mailto:` link is a Default. Acceptance: the text on `/kontakt` contains the address; the link has `href="mailto:kontakt@gardsby.dev"`.
- **CONTACT-02** The site has no contact form, no booking link, no phone number and no e-mail address other than `kontakt@gardsby.dev`. _Source: D-17, D-27._ Acceptance: the every-route suite finds no `<form>` and no link to a † booking host (`calendly.com`, `cal.com`, `bokadirekt.se`); the content-policy scan finds no phone number and no other address.
- **CONTACT-03** Mail to `kontakt@gardsby.dev` reaches the owner's inbox (Cloudflare Email Routing, owner task O-06). _Source: D-18, D-27._ Acceptance: at launch the owner confirms a test message from an outside address arrived.

## 10. Articles (ART)

The structure is built in v1; the site launches with 0–1 article (D-20). The first article (D-32) is content, planned as roadmap P-01.

- **ART-01** The article list at `/artiklar` shows published articles newest first, each linking to its page. _Source: D-20._ _Assumed:_ each entry shows title, publication date and description. Acceptance: three fixture articles appear in descending `publishedAt` order with those fields.
- **ART-02** Each published article has a statically generated page at `/artiklar/<slug>` with the title as `h1`, the date in `<time>`, a body that supports headings, paragraphs, lists, links, code blocks and images with alt, and `og:type` `article` with `article:published_time`. _Source: D-20, D-32._ Acceptance: a fixture article with each element renders them semantically (`h2`–`h3`, lists, `pre code`, `img[alt]`) and carries both meta tags.
- **ART-03** An article with `draft: true` is not built, listed or in the sitemap in production builds. _Source: D-20, Default._ Acceptance: a fixture draft is absent from list and sitemap and its path returns 404 in a production build.
- **ART-04** While no article is published, no `/artiklar` route is generated and no navigation link to it is rendered (SITE-01); both appear with the first published article. _Source: D-20, D-45._ Acceptance: a production build with zero published fixture articles has no `/artiklar` route in the build output or the sitemap, `/artiklar` returns 404 and no page links to it; with one published fixture article the list, the navigation link and the sitemap entry appear.

## 11. Content model (CONTENT)

All copy lives in typed content files in the repository (D-03). Swedish now, ready for English (D-23). File format and validation library are technical choices of R-03.

| Entity | Fields (required unless marked optional) | Values known now |
| --- | --- | --- |
| Site | `companyLine`, `companyName`, `contactEmail`, nav and CTA labels, status labels, per-page `title` and `description`, not-found text | `companyLine` = "Gardsby, enskild firma, godkänd för F-skatt" (D-37); `companyName` = "Gardsby, enskild firma" (D-14); `contactEmail` = "kontakt@gardsby.dev" (D-27); `dev` and `private` labels (D-40); labels and page texts are microcopy for owner approval (O-11) |
| Profile | `name`, `title`, `intro`, `about`, `trainedYear`, `region`, `linkedInUrl`, `photo` {`src`, `alt`, `width`, `height`}, `cv` {`url`} (the hosted file, D-42) | `name`, `title` (D-14); `trainedYear` = 2007, region, `linkedInUrl` (D-39); `intro` drafted for approval (D-46); the rest `‹OWNER›` |
| Service | `slug`, `order`, `title`, `summary` | four entries in D-35 order; texts drafted for approval (D-46) |
| Project | read from `docs/content-approved/projects.json` (D-40): `id`, `title`, `problem`, `solution`, `role`, `tags`, `status`, `link`, `codeLink` (optional), `images`; plus `alt` per image | seven approved entries; alt texts drafted for approval |
| Article | `slug`, `title`, `description`, `publishedAt`, `updatedAt` (optional), `draft`, `body`, `image` (optional) | none yet |

- **CONTENT-01** All user-visible text and every media reference come from typed content files under † `content/` (projects from the approved file, PROJ-06); components hold no copy. Content is validated at build: a missing required field, an invalid URL, a duplicate slug or a missing image file fails the build with a message naming the file and field. _Source: D-03, D-23._ Acceptance: types for each entity pass `tsc`; a unit test per error class on fixtures; `pnpm build` fails on an invalid fixture; copy in components is caught by the lint rule of section 17.
- **CONTENT-04** Every text field is keyed by locale: `sv` required, `en` optional and unused in v1. Swedish routes have no prefix; English, when added, goes under `/en` without type changes. _Source: D-23, D-47._ The `/en` prefix is a Default. Acceptance: fixtures with `sv` only and with `sv` + `en` validate, one without `sv` fails; routing and content code take the locale as a parameter.
- **CONTENT-05** Content the owner has not supplied uses the placeholder marker † `[ÄGARE]`. Development and preview builds render it visibly marked; a production build (`VERCEL_ENV=production`) fails while any marker remains, listing file and field. _Source: D-01._ Acceptance: unit tests of the placeholder finder; a production-mode build with a fixture marker fails.
- **CONTENT-06** Text about the owner, the projects and the services enters content files only from owner-approved text: her message, `docs/content-approved/`, or a draft she approves in the PR. _Source: D-01, D-33, D-39, D-40._ Acceptance: each PR changing such text lists the fields under "Questions for Madde88"; no content file contains text from `.implement/research/`.

## 12. Brand (BRAND)

The spec picks no colours or fonts. Tokens are decided in R-02 from 2–3 proposals the owner reviews as prototypes, before any page item starts.

- **BRAND-01** The site has its own restrained, professional developer identity, visually distinct from the other Gardsby sites, with deep raspberry pink as a sparing accent on a calm base (light, dark or both: Q-8). _Source: D-19, D-31._ Acceptance: Madde88 approves one of 2–3 prototypes as distinct from the other Gardsby sites; the choice and its accent rules (which elements may use the accent) are recorded here as `Decision (Madde88 <date>)`.
- **BRAND-03** Design tokens (colours, type scale, spacing, radii, focus style) are defined once and components use only tokens; every text/background pair used meets WCAG 2.2 AA contrast (4.5:1, large text 3:1), and the accent and focus indicator meet 3:1 against their backgrounds. _Source: D-19, D-31, Default._ Acceptance: a pure contrast module with unit tests checks every declared pair; raw colour literals outside the token file are caught by the lint rule of section 17.

## 13. SEO and sharing (SEO)

- **SEO-01** Every page has a unique Swedish `<title>`, a meta description from the site content file and an absolute canonical URL on the canonical host `https://gardsby.dev` (D-47). _Source: D-18, D-23, D-26, D-47._ Acceptance: a test over every built page finds a unique title, a description and a canonical URL starting with `https://gardsby.dev/`.
- **SEO-03** `sitemap.xml` lists every public route (published articles included, drafts excluded); `robots.txt` allows indexing in production; preview deployments are not indexable. _Source: D-18, D-20, Default._ Acceptance: tests of the generated sitemap and robots; at launch, a preview URL shows `X-Robots-Tag: noindex` _[unverified that Vercel adds it by default; verify with `docs-lookup`, build nothing custom unless missing]_.
- **SEO-04** Every page has Open Graph and Twitter card tags (title, description, image) with a default share image in the approved design. _Source: D-19, Default._ Acceptance: a test finds `og:title`, `og:description` and `og:image` on every built page; the image URL returns 200.

## 14. Analytics and hosting (ANALYTICS, HOST)

- **ANALYTICS-01** Vercel Web Analytics runs on production deployments only and records page views only, with no custom events in v1. _Source: D-30, D-48._ Acceptance: the analytics script is present in a production build and absent in development and test runs; no custom event call exists.
- **HOST-01** The site is hosted on the owner's existing Vercel team; `main` deploys to production, every PR gets a preview, and the Node version on Vercel matches `engines.node`. _Source: D-02, D-18._ Acceptance: at launch a production deployment from `main`, a preview URL on a PR and the Node version from the build log are recorded.
- **HOST-02** gardsby.dev is served over HTTPS with DNS at Cloudflare; the canonical host is `gardsby.dev` (D-47); `http://` and `www.gardsby.dev` redirect permanently to `https://gardsby.dev/`. _Source: D-18, D-47._ Acceptance: `curl -I` on `http://gardsby.dev/`, `http://www.gardsby.dev/` and `https://www.gardsby.dev/` each shows 301 or 308 with `Location` on `https://gardsby.dev/`.

## 15. Security and privacy (SEC)

- **SEC-02** The site collects and stores no personal data: no forms, no cookies, no `localStorage` or `sessionStorage` writes, no cookie banner and no privacy page in v1. _Source: D-17, D-30, D-38._ Acceptance: the every-route suite, run on a local `next start` production build, finds `document.cookie` empty, no `Set-Cookie`, both storages empty and no consent dialog; no privacy route is generated.
- **SEC-03** One content-policy scan checks all content files and the visible text of every built page against one pattern table: job phrases (`söker jobb`, `söker nytt jobb`, `öppen för nya roller`, `open to work`, `tillgänglig för anställning`; confirmed, D-48), and the † patterns hourly rate (`/kr\s*\/\s*(tim|h)|timpris|per timme/i`), price (`/\d[\d\s]*\s*(kr|sek|:-)/i`), identity number (`/\b(\d{2})?\d{6}[-+]?\d{4}\b/`), phone (`/(\+46|0)[\s-]?7\d([\s-]?\d){7}/`) and any e-mail address other than `kontakt@gardsby.dev`. _Source: D-13, D-16, D-17, D-22, D-27, D-37, D-48._ Acceptance: unit tests per pattern with a hit and a miss; the scan fails the gate on a match.
- **SEC-04** Responses carry `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` disabling unused features, and this static-site Content-Security-Policy (Default): `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests`. Why this form: Next.js can add nonces only to dynamically rendered pages, and statically generated pages carry inline bootstrap scripts without a nonce (Next.js CSP guide, checked 2026-12-20), so a nonce CSP would break ARCH-01; `'self'` covers Vercel Web Analytics if it is served from `/_vercel/insights` _[unverified; the planner checks with `docs-lookup`]_. A hash-based CSP is post-v1 (P-07). _Source: D-01, D-03, D-30, Default._ Acceptance: a test of the header configuration; at launch `curl -I` on production shows each header and the site and analytics work without CSP errors in the console.
- **SEC-05** Pages load no resources from third-party origins; fonts are self-hosted. _Source: D-30, Default._ Acceptance: the every-route suite records all requests and finds only the site's origin.
- **SEC-07** Published images carry no EXIF or GPS metadata (the K9Tracker map screenshot is shown by the owner's choice, D-40). No PDF is committed; the CV, hosted outside git, carries no document metadata (author, creator, XMP) (D-42). _Source: D-33, D-36, D-40, D-42, D-43._ Acceptance: a test reads every image under `public/` and fails on EXIF GPS or camera tags; a gate check that no PDF is committed (guards D-42; fails when `git ls-files '*.pdf'` lists any file); the PR that adds the CV link reports a metadata read of the hosted file (for example with `exiftool`) showing no author, creator or XMP.

## 16. Quality floors (UX, PERF, ARCH)

- **UX-01** Every page meets WCAG 2.2 AA. _Source: D-01, Default._ Acceptance: an axe scan (WCAG 2.2 A and AA rules) in the every-route suite finds zero violations on desktop and mobile; ux-reviewer checks the rest per `review-checklist` and `references/ux-a11y.md`.
- **UX-02** Content reflows without horizontal scrolling from 320 CSS px; every interactive element is reachable by keyboard in a logical order with visible focus; a skip link leads to the main content. _Source: D-01, D-13, Default._ Acceptance: the every-route suite at 320 px finds `scrollWidth <= clientWidth`; tabbing starts at the skip link and reaches every link and button, each with a visible focus style.
- **PERF-02** Lighthouse CI (mobile preset) on a production build of every v1 route meets these lab budgets, _assumed, owner to confirm_: Performance score ≥ † 90, LCP ≤ † 2.5 s, CLS ≤ † 0.1, Total Blocking Time ≤ † 200 ms. _Source: D-21, Default._ Acceptance: a CI job runs Lighthouse CI against `next start` and fails on a budget miss.
- **PERF-03** First-load JavaScript per route is at most † 150 kB compressed (_assumed, owner to confirm_), and no PR grows it more than 25 % against `main`. _Source: D-10, Default._ Acceptance: the PR report lists first-load JS per route from `next build`; R-01 records the baseline.
- **ARCH-01** One Next.js App Router app in TypeScript (strict) in the repository root, with pnpm and `<html lang="sv">`; every route is statically generated; no database, no own backend: no Route Handlers or Server Actions except build-time metadata routes (sitemap, robots, share images). _Source: D-02, D-03, D-23._ Acceptance: `tsconfig.json` has `"strict": true`; `next build` marks every route static; a test fails on any other `route.ts` or a `"use server"` directive.

## 17. Delegated to skills

These rules are not requirements here. R-01 adds the missing ones (via `ai-files`) so that reviewers apply them on every PR.

| Rule | Goes to | Status |
| --- | --- | --- |
| Server Components by default; `'use client'` only on the smallest component that needs it | `nextjs-rules` (also `review-checklist` Architecture) | add in R-01 |
| `next/image` with dimensions and responsive sizes, LCP image prioritised; `next/font` self-hosted | `nextjs-rules` | add in R-01 |
| Metadata API for titles, descriptions, canonical and share tags; check that every route is static in `next build` output | `nextjs-rules` | add in R-01 |
| Lint rule: no raw colour literals (hex, `rgb()`, `hsl()`, `oklch()`) outside the token file (BRAND-03) | `nextjs-rules` + ESLint config | add in R-01 (rule active from R-05) |
| Lint rule on JSX text nodes: no copy in components (CONTENT-01) | `nextjs-rules` + ESLint config | add in R-01 |
| The every-route Playwright suite (axe, 320 px, header and footer, requests, cookies and storage, no form) and the content-policy scan: shared harnesses, page items only add their route | `testing-standards` | add in R-01 (harness built in R-03 and R-05) |
| One `h1` per page, headings in order, `header`/`nav`/`main`/`footer` landmarks | `review-checklist/references/ux-a11y.md` | add in R-01 |
| `target="_blank"` links have `rel="noopener noreferrer"` | `review-checklist` Security | add in R-01 |
| Reduced motion, visible focus, target size (44 × 44 px), accessible names for meaningful images | `review-checklist` UX | already there |
| No secrets in the repository or client bundles; exact dependency versions; pure domain modules with tests | `AGENTS.md`, `review-checklist`, `coding-rules-general` | already there |
| Gate scripts `pnpm check`, `test`, `check:full` and CI running `pnpm check` (D-06, D-12) | `testing-standards`, `AGENTS.md` Commands | update in R-01 |

## 18. Decision notes

- D-36 refines D-14 on the photo: real photos of the owner retouched with AI, not a fully AI-generated image.
- D-34 keeps the CV of D-28 within D-13's rule: the site never says the owner is looking for a job (TONE-01). D-42 settles where the CV lives and what it holds.
- D-20 replaced the earlier "no blog": the article structure is built now; launch with 0–1 article.
- D-31 says "light or dark base" without choosing: Q-8, settled by the prototype in R-02.
- D-40 approves the seven project cards in `docs/content-approved/`, replacing the research drafts, including status, links and the K9Tracker map and dog screenshots.
- D-41 settles D-33's "a card shows an image": a card without approved images is shown without an image until the owner supplies one, and missing images never block launch.

## 19. Open questions

Only Madde88 can answer these. Options are the known ones; the recommendation is Claude's and never a decision.

- **Q-1 Retouch tool** (ABOUT-01). Which retouch tool? Claude lists options with how each handles the uploaded photos when R-13 starts. Placement resolved: D-43.
- **Q-2 About text** (ABOUT-02). Which facts beyond D-39 (for example what she likes to build, areas of experience, a short personal line)? Recommendation: 3–5 facts as bullet points, which Claude drafts into text for approval. Asked when the about-page item (R-09) starts.
- **Q-3 Several images and status labels** (PROJ-03, PROJ-08). Several images on a card: A) the first image, the rest on interaction, B) all side by side. Swedish labels for `live` and `beta` (examples, not approved: "Lanserad", "Beta"). Settled with the prototype in R-02; recommendation: A.
- **Q-4 CV** (ABOUT-04, SEC-07). Resolved: D-42.
- **Q-5 Footer extras** (SITE-03). Footer extras: copyright year, contact address? Recommendation: none, so the footer holds only the D-37 line and the LinkedIn link. LinkedIn placement resolved: D-44.
- **Q-6 Start and services copy** (HOME-02, HOME-03, SERV-01). Resolved: D-46.
- **Q-7 Zero articles** (ART-04, SITE-01). Resolved: D-45.
- **Q-8 Base colour** (BRAND-01). A) light base, B) dark base, C) both, following the system setting? Settled by the prototype in R-02; recommendation: show light and dark proposals, pick A or B for v1.
- **Q-9 Paths and host** (section 2, SEO-01, HOST-02, CONTENT-04). Resolved: D-47.
- **Q-10 Job phrases and analytics events** (SEC-03, ANALYTICS-01). Resolved: D-48.
- **Q-11 First article author** (P-01). Resolved: D-49.
- **Q-12 First article timing** (P-01). Resolved: D-49.

## 20. Changelog

Round 3 (2026-12-21): D-42 to D-49 resolve Q-4, Q-6, Q-7, Q-9, Q-10, Q-11 and Q-12 and the placement parts of Q-1 and Q-5; Q-1 is reduced to the retouch tool and Q-5 to footer extras. Updated to state the decisions with acceptance tests: section 2, SITE-01, SITE-03, HOME-02, HOME-03, SERV-01, ABOUT-01, ABOUT-03, ABOUT-04, ART-01, ART-02, ART-04, the content model table, CONTENT-04, SEO-01, ANALYTICS-01, HOST-02, SEC-03, SEC-07 and section 18. † removed from the paths and the job-phrase list. No IDs merged or removed.

Round 2 (2026-12-20, review `.implement/review-spec.md`): 94 → 50 requirements. Merged or removed IDs (old → new):

SITE-02 → SITE-01; SITE-04 → SEC-02. TONE-04, TONE-05 → TONE-03; TONE-06 removed (restated HOME-01, SITE-03, SERV-03). HOME-04 → HOME-03. SERV-02 → SERV-01; SERV-04, SERV-05 → SERV-03. PROJ-02, PROJ-07 → PROJ-01; PROJ-05 → PROJ-04; UX-06 → PROJ-03. ABOUT-05 → ABOUT-03; ABOUT-06 → ABOUT-02. CONTACT-04 → CONTACT-02. ART-05, SEO-05 → ART-02; ART-06 → roadmap P-01. CONTENT-02, CONTENT-03, ARCH-05 → CONTENT-01; ARCH-08 → CONTENT-04. BRAND-02 → BRAND-01; BRAND-04 → BRAND-03. SEO-02 → SEO-01. ANALYTICS-02 → SEC-02; ANALYTICS-03 → ANALYTICS-01. HOST-03 → HOST-01. SEC-01, SEC-06 → section 17. UX-03 → UX-02; UX-04, UX-05, UX-08 → section 17; UX-07 → ARCH-01. PERF-01 removed (no field data in v1; lab budgets in PERF-02); PERF-04 → section 17 and PERF-02. ARCH-03, ARCH-04 → ARCH-01; ARCH-02, ARCH-06, ARCH-07, ARCH-09 → section 17. Content-scan parts of TONE-01, TONE-03, TONE-05, CONTACT-04 and old SEC-03 → SEC-03.
