# Digital Universe — Implementation Report

Branch: `redesign/digital-universe` · Base: `master` at `ffff41a` (untouched — verified, see §6)
Date verified: 2026-12-11 · Verified against local HEAD `f68913b` (Stage 7) plus the two Stage 8 fixes in §5.
Final Fixes round: 2026-12-11 — see §11. The round's remote commits are `f716d9b` (Stage A fixes), `b9bdd7e` (Stage B screenshot integration), `24d3e4d` (Stage C fidelity corrections), plus 12 single-file deletions of the legacy components (§11). Branch head after the Final Fixes report push: `adbbdb3` (this report, `docs: Final Fixes round`); final head recorded in §11.
Status: **ready for draft PR review.** Nothing has been merged or deployed. The owner reviews the Vercel preview first; nothing goes live before that review.

## 1. What was built

Digital Universe (Celestial Luxury) replaces the portfolio's visual system and all public page templates, keeping the existing data layer, admin dashboard, auth, and API routes intact.

**Pages**

| Route | Page | Source of content |
|---|---|---|
| `/` | The Origin — home | `src/app/page.js` + `HomeClient.jsx` |
| `/projects` | Project Galaxy — index + detail overlay | `src/app/projects/` |
| `/projects/[id]` | Project World — per-project case-study template | `src/app/projects/[id]/` |
| `/skills` | Skill Constellation | `src/app/skills/` |
| `/experience` | The Journey — experience & education timeline | `src/app/experience/` |
| `/about` | Personal World | `src/app/about/` |
| `/contact` | The Signal — contact form (existing `/api/contact`) | `src/app/contact/` |
| `/blog`, `/blog/[slug]` | The Journal — empty state until first post is published | `src/app/blog/` |
| `/resume` | Resume | `src/app/resume/` |
| `/login`, `/dashboard/*` | Existing admin (unchanged except project-form extensions, §4) | `src/app/login/`, `src/app/dashboard/` |
| `/sitemap.xml`, `/robots.txt` | Existing SEO routes (sitemap now lists the universe routes) | `src/app/sitemap.js`, `public/robots.txt` |

**New universe components** (`src/components/universe/`): `CelestialBackground`, `Starfield`, `Nebula`, `OrbitalRings`, `UniverseNav`, `UniverseFooter`, `UniverseMap`, `UniverseButton`, `UniverseInput`, `SectionHeading`, `Chip`, `Tabs`, `PlanetEmblem`, `ProjectLinkButtons`, `IllustrativePreview`, `States`, `destinations.js`. Motion primitives in `src/lib/universe-motion.js` (framer-motion; 150 ms state-change / 320 ms surface-enter / 600 ms orbital-drift per the design system). Link safety in `src/lib/project-links.js`; Journal gating in `src/lib/journal.js`; skill grouping in `src/lib/skill-constellation.js`.

Design tokens, fonts, and primitives: `src/app/globals.css`, `tailwind.config.js`, `src/app/layout.js` (Cormorant / Lato / Spline Sans Mono via `next/font/google`).

## 2. Design fidelity vs the Stitch files

Reference: `stitch/.../digital_universe_design_system.md` and `notes/screen-inventory.md` (8 screens).

**Matches the system exactly**

- Palette: midnight `#10131D`, deep-space `#0B0E18`, champagne `#F5D592` / `#D8B979`, starlight ivory `#E0E2F0`, warm secondary text `#D0C5B5`, celestial blue `#9FCAFE`, starlight silver `#CED7FF`. Never pure `#000000`.
- Typography: Cormorant display/headings, Lato body/navigation, Spline Sans Mono technical labels, at the specified sizes/weights.
- Layout: 4px/8px harmonic spacing, hairline `outline-variant` borders, tonal surface layering, radii (cards 16/24px, buttons/chips pill, orbital nodes full circle). No heavy shadows or neon glows.
- Motion: durations/easings per the system; transform/opacity only; `prefers-reduced-motion` respected via `useReducedMotion` + `matchMedia` (`src/lib/universe-motion.js`).
- Voice: sentence case body copy, Title Case destinations, verb-phrase CTAs ("Explore Project", "Send Signal", "Return to Galaxy"). No hype words, no sci-fi roleplay.

**Derived (no Stitch asset existed)**

- `PlanetEmblem`: each project gets a champagne-ringed planet disc with its monogram in Cormorant — no binary images, no hotlinked art.
- `IllustrativePreview`: clearly labelled visual placeholders for project covers until real screenshots are supplied (see §5).
- `UniverseMap`: the home navigation map is an implementation of the inventory's route map, not a traced Stitch frame.

**Deliberately changed — and why**

- **Precise coordinates removed.** The screens show Sahiwal coordinates; the site shows city/region text only. One explanatory comment in `src/app/HomeClient.jsx:36` still records the coordinates as the reason for the removal; no coordinates are rendered anywhere.
- **Stitch contact/social details NOT published.** The screens' email is unverified and their GitHub/LinkedIn rows point at generic homepages. Footer and contact details come only from `src/data/profile.json` + `src/data/socials.json` (verified: `asadullahsadiqalvi@gmail.com`, GitHub `Asadalvi979`, WhatsApp `+92 330 7495544`).
- **No sample skill claims published.** The Skills page renders only the 8 stored records (HTML, CSS, JavaScript, Bootstrap, Django, PHP, MySQL, C++). React / TypeScript / MongoDB / Node.js do not appear as skills anywhere in rendered copy.
- **Portrait is a monogram fallback.** `profileImage` is empty, so About and the nav show a champagne-ringed "AS" monogram plate instead of a photo.
- **Journal hidden with zero posts.** `hasJournal` is false while `posts.json` is empty, so no `/blog` link appears on the home page; `/blog` itself renders an honest empty state (verified §3).
- **Only 2 projects exist in the records** (CampNect, FoodLynk). The screens also show Green Mart and RGB Color Screen, but those are not in `projects.json`, so they are not rendered. The link-safety allowlist (`src/lib/project-links.js`) already knows their correct hosts for when records are added.

## 3. Functional verification (Stage 8, run fresh 2026-12-11)

### 3.1 Build and lint

- `npm run build` — **PASS**. Next.js 14.2.35, compiled successfully, 41 static pages generated. First Load JS shared by all: 87.3 kB. One advisory warning only: `Browserslist: caniuse-lite is 6 months old` (run `npx update-browserslist-db@latest` at some point; not a failure).
- `npm run lint` — **PASS**. `✔ No ESLint warnings or errors`.

Route table from the build (abridged): `/`, `/about`, `/blog`, `/blog/[slug]`, `/contact`, `/experience`, `/projects`, `/projects/[id]`, `/resume`, `/skills` dynamic; `/dashboard/*`, `/login` static; `/api/*` dynamic; `/sitemap.xml` static.

### 3.2 Route smoke test (`next start` + curl, production build)

| Route | Status | Expected | Result |
|---|---|---|---|
| `/` (Origin) | 200 | 200 | PASS |
| `/projects` | 200 | 200 | PASS |
| `/projects/1` (CampNect) | 200 | 200 | PASS |
| `/projects/2` (FoodLynk) | 200 | 200 | PASS |
| `/projects/999` | **404** | not-found | PASS (after Stage 8 fix, §5) |
| `/projects/3`, `/4`, `/5` | 404 | 404 (no such records) | PASS |
| `/skills` | 200 | 200 | PASS |
| `/experience` | 200 | 200 | PASS |
| `/about` | 200 | 200 | PASS |
| `/contact` | 200 | 200 | PASS |
| `/blog` | 200 | 200 (honest empty state) | PASS |
| `/blog/no-such-article` | 404 | 404 | PASS |
| `/resume` | 200 | 200 | PASS |
| `/login` | 200 | 200 | PASS |
| `/dashboard` (no session) | 307 → `/login` | redirect to `/login` | PASS |
| `/api/projects` (GET) | 200 | JSON list | PASS (2 records) |
| `/sitemap.xml` | 200 | 200 | PASS |
| `/robots.txt` | 200 | 200 | PASS |

No contact-form message was submitted, no login was attempted, no data was modified.

### 3.3 Conditional Journal

- `GET /api/posts` returns `[]` — 0 published posts.
- Home page HTML contains **0** `href="/blog"` links (curl + grep).
- `/blog` renders the honest empty state: "Empty Journal — Journal opens the moment the first article is published. Until then, the projects tell the story."

### 3.4 SEO

Every main page renders a unique `<title>` and `meta name="description"` (verified by curl + grep):

- `/` — "Asadullah Sadiq | Full Stack Developer in Sahiwal, Pakistan"
- `/projects` — "Projects — Full Stack & Web Applications | Asadullah Sadiq"
- `/projects/1` — "CampNect — Project" (description from the stored record)
- `/skills` — "Skills — Connected Craft & Engineering | Asadullah Sadiq"
- `/experience` — "Experience — Work & Professional Background | Asadullah Sadiq"
- `/about` — "About Me — Skills, Education & Journey | Asadullah Sadiq"
- `/contact` — "Contact — Get in Touch | Asadullah Sadiq"
- `/blog` — "The Journal — Field Notes from the Cosmos | Asadullah Sadiq"
- `/resume` — "Resume — Skills, Education & Certifications | Asadullah Sadiq"
- `/login` — "Login | Asadullah Sadiq"

`sitemap.xml` lists 10 URLs: `/`, `/about`, `/projects`, `/skills`, `/blog`, `/experience`, `/resume`, `/contact`, `/projects/1`, `/projects/2`. `robots.txt` is present (`Allow: /`, `Disallow: /dashboard`, `/login`, `/api/`, sitemap reference included). Project pages carry BreadcrumbList JSON-LD; missing projects are `noindex` and now return a real 404 (§5).

### 3.5 Content-integrity greps over `src/`

| Check | Result | Notes |
|---|---|---|
| `lh3.googleusercontent.com` | **0** | No hotlinked Google user-content images. |
| `contact@asadullahsadiq.me` | **0** | After Stage 8 fix (§5); was 1 hit in a footer comment. |
| React / TypeScript / MongoDB / Node.js as skills | **0 in rendered copy** | `/skills` renders only the 8 stored skills. Residual source hits, none of them claims: `typescript` appears once in the dashboard tech-stack **icon picker** list; `Node.js` once in a comment in `src/lib/auth.js`; `React` in imports and in the **pre-existing** root-layout SEO metadata (see §5 note). |
| Generic stats ("coding hours", "1264", "2000+") | **0 in rendered copy** | `/` and `/about` HTML contain none. Residual source hits: the words "coding hours" appear in an explanatory comment in `AboutClient.jsx` and in the unused legacy `AboutPreview.jsx`, which still contains a `Coding Hours 2000+` stat in code (not rendered anywhere). The literal `1264` appears only inside a randomly generated star-field position in rendered HTML (`top:27.80526012647897%`), not as a stat. |
| Precise coordinates | **0 outside explanatory comments** | One comment in `HomeClient.jsx:36` records why they were removed. |

## 4. Dynamic-content integration

- **Data sources:** local JSON under `src/data/` (`projects.json`, `skills.json`, `posts.json`, `profile.json`, `socials.json`, `experience.json`, `education.json`, `certifications.json`, `services.json`, `categories.json`, `techStack.json`); in production the same records are served through the existing API/Redis layer. No new data store was introduced; no production data was touched.
- **Optional project fields (Stage 6):** the Project World template renders `problem` / `problemTitle`, `solution` / `solutionTitle`, `role`, `context`, `image`, `features[]`, `screenshots[]`, and `subProjects[]` only when present; all are absent from the current records, so the template falls back cleanly to description + technologies + links + illustrative preview.
- **Dashboard extensions (Stage 6):** the dashboard project form (`src/app/dashboard/projects/page.js`) now edits all of the above optional fields, with row editors for `features` and `screenshots`. The tech-stack icon picker offers `react` / `typescript` / `nodejs` icons — these are icon choices for owner-added records, not skill claims.
- **Link safety:** `ProjectLinkButtons` + `src/lib/project-links.js` render no button for unsafe or missing URLs (e.g. FoodLynk's `live: "#"` renders no Live Demo button; its `github` points at the profile root, so the Code button goes to the profile — see §5).

## 5. Stage 8 fixes and open content notes

**Fixed in this stage (2 small, safe fixes; both re-verified by rebuild + full re-test):**

1. **`/projects/999` returned HTTP 200 with an in-page "Project Not Found" UI (soft 404).** Fixed in `src/app/projects/[id]/page.js` by calling `notFound()` when no record matches, matching the existing blog-slug pattern. Now returns a real 404. The in-page fallback in `ProjectDetailClient` remains as dead defensive code.
2. **Footer comment contained the literal unverified Stitch email** (`contact@asadullahsadiq.me`), failing the §3.5 grep. Reworded the comment in `src/components/universe/UniverseFooter.jsx` to state the address is unverified without printing it. Rendered output unchanged.

**Open content notes (not defects in the build — owner decisions):**

- **Pre-existing SEO metadata claims React/Next.js.** The root layout description ("building scalable web applications with React, Next.js, Django, and PHP") and JSON-LD (`"React Developer"`, `knowsAbout: React`) predate this redesign (present since the pre-redesign SEO commit `5fe0e85`); the redesign did not add them. If the owner wants the metadata to match the stored skills exactly, that is a separate content edit — not made here, because it changes long-standing production SEO copy. **Update (Final Fixes round, §11): fixed.** The layout description and JSON-LD now say "Django, PHP, JavaScript, and MySQL"; keywords dropped "React Developer"; `knowsAbout` dropped React/Next.js. Homepage HTML now contains 0 occurrences of "React".
- **Project-link data faults still in the records:** CampNect stored Live URL is the stale Railway host (`https://campnect-production.up.railway.app/` — correct host is `https://camp-nect.vercel.app`); FoodLynk Code URL is the profile root (`https://github.com/Asadalvi979` — should be the `foodLynk` repo) and its Live URL is `"#"`. Green Mart and RGB Color Screen have no records at all; their demo links are broken on the live site (Green Mart GitHub Pages URL 404s; rgb-color-screen 404s). Fix via the dashboard or a data edit — the link guard already suppresses broken buttons.
- **Real project screenshots captured 2026-12-11** (CampNect desktop/mobile/login, Green Mart desktop/mobile — visually verified as the real apps) are **not in the repo**: the GitHub connector cannot push binary files, so the owner must drop them into `public/projects/` on this branch himself (or via GitHub web upload), after which the Galaxy/Project World code gets wired to them. Until then the illustrative previews stay, labelled as such. FoodLynk has no live deployment and rgb-color-screen re-verified 404, so both stay as labelled illustrative previews. **Update (Final Fixes round, §11): the wiring is DONE.** Galaxy and Project World now use the real PNGs at `/projects/*.png` with graceful fallbacks to the labelled illustrative previews when a file is absent (verified in the browser both with and without the PNGs present). The 5 PNGs themselves are still not in the repo — a verified ZIP is ready for the owner, and the GitHub web upload is the only route (the connector has no binary path; see §11).
- **Dead legacy code noted, not removed:** `src/components/AboutPreview.jsx` is unused and still contains the removed `Coding Hours 2000+` stat; legacy `HeroSection.jsx` (GSAP) is not rendered on the new home; Lenis CSS rules exist in `globals.css` with no Lenis import. Harmless, but a cleanup pass could delete them. **Update (Final Fixes round, §11): removed.** All 12 confirmed-unused legacy components were deleted after grep-verified reference checks (AboutPreview, Counter, FeaturedProjects, FloatingIcons, Footer, HeroSection, Navbar, ProjectCard, ServicesSection, TechStackSection, ThemeToggle, Timeline), plus the orphaned FloatingIcons CSS. No `1264`/`2000+`/coding-hours remnants remain in `src/`.

## 6. Master untouched — verification

GitHub connector read (`list_commits`, `owner: Asadalvi979`, `repo: portfolio`, `sha: master`, `perPage: 1`):

- Master head: **`ffff41af335ec4f7a1694808626692ae685c0758`** — "fix(ui): use more screen width on large displays", 2026-09-05. Unchanged from the branch base. No commit in this work touches `master`.

## 7. Known limitations

- **Visual/browser testing — DONE in the Final Fixes round (§11).** Stage C ran the production build in a real Chromium via Playwright and captured every destination at 1440px and 390px (captures in the workspace `fidelity/` folder). Zero JS `pageerror`s on any page. Real-device testing at 360 / 768 / 1024 px and Firefox/Safari are still not covered.
- **Reduced motion — verified on screen in the Final Fixes round (§11).** Emulated `prefers-reduced-motion`: identical content, no movement, instant map navigation.
- **Dashboard form click-through not browser-tested** (no login attempted; no data modified). The `technologies` crash fix is verified at code/unit/render level; the owner can click through Edit on a record lacking `technologies` after deploy.
- **Vercel preview URL unconfirmed.** See §11: the Vercel connector exists but is not connected to Muse, and the PR page text fetch shows no Vercel bot comment (it cannot see the Checks tab). Owner instructions for opening the preview are in the workspace file `vercel-preview-instructions-2026-12-11.md`. **Redis warning (confirmed by code): if `KV_REST_API_URL` / `KV_REST_API_TOKEN` are exposed to the Preview environment, dashboard writes on the preview modify production Redis directly** — the code does not distinguish Preview from Production (`NODE_ENV` is `"production"` on Preview builds too). Scope those vars to Production-only in Vercel before using the preview dashboard, or browse public pages only.
- **Two documented risks from Stage 8 — BOTH FIXED in the Final Fixes round (§11):**
  1. ~~The RSC flight payload includes full project records~~ — fixed: `src/lib/public-project.js` serializes only the public fields needed for rendering; verified by marker test (marker present in `/api/projects`, absent from page HTML).
  2. ~~The dashboard project list assumes `technologies` exists~~ — fixed: `src/lib/project-fields.js` normalizes missing/null/invalid values to `[]` everywhere the dashboard and API read/write them; verified with 32/32 unit assertions.

## 8. Rollback strategy

- **Revert the branch:** delete `redesign/digital-universe` (remote + local) or revert its commits. `master` is untouched at `ffff41a` and production is unaffected — this work has never been merged or deployed, so rollback is a branch deletion, not a production incident.
- **If merged by mistake:** revert the merge commit on `master` and redeploy the previous production deployment from Vercel.

## 9. Commits

Local stage commits on `redesign/digital-universe` (base `ffff41a`):

| Stage | Local SHA | Subject |
|---|---|---|
| 1 | `8b16791` | feat(universe): design tokens, fonts and celestial background primitives |
| 2 | `e1e2168` | feat(universe): shared layout, navigation and Origin homepage |
| 3 | `3790f0b` | feat(universe): Project Galaxy map + gallery and Project World template |
| 4 | `289e64a` | feat(universe): Skill Constellation, Journey timeline and Personal World |
| 5 | `60b3094` | feat(universe): Signal contact and Journal |
| 6 | `03fc695` | feat(universe): dynamic content verification and dashboard extensions for optional project fields |
| 7 | `f68913b` | feat(universe): coordinated motion, responsive refinement and accessibility |
| 8 | *(this report + 2 fixes — local commit to be pushed by the coordinator)* | docs: Digital Universe implementation report |

Remote SHAs from the coordinator's snapshot pushes (same 7 stages, in order): `e427a8b`, `916cf39`, `e6678f4`, `cf14e23`, `94368be`, `a39dbac`, `805cbb4`. Stage 8 (this report + two small fixes) pushed as `fa4e6ee`.

## 10. Remaining content / asset requirements (owner)

1. Higher-resolution portrait (or confirm the "AS" monogram plate stays).
2. Drop the 5 captured screenshots into `public/projects/` on this branch (ZIP ready in the workspace — see §11; GitHub web upload is the only route, the connector cannot carry binaries). The Galaxy/Project World wiring is already done — the real screenshots appear with no code change once the files land.
3. Fix project-link data — corrections prepared for dashboard review in the workspace file `project-link-corrections-2026-12-11.md` (see §11): CampNect Live URL → `https://camp-nect.vercel.app`; FoodLynk Code URL → `https://github.com/Asadalvi979/foodLynk` (verified: public repo, default branch `main`); Green Mart + RGB Color Screen demo links stay hidden until fixed. No data was written by this round.
4. Skill descriptions/categories are optional — the constellation works from name + level alone.
5. Owner-supplied case-study content for `problem` / `solution` / `features` per project (fields exist in the dashboard; records are empty).
6. ~~Confirm or update the pre-existing root-layout SEO copy (React/Next.js claims, §5).~~ Done in the Final Fixes round (§11): layout description and JSON-LD now say "Django, PHP, JavaScript, and MySQL".

## 11. Final Fixes round (2026-12-11)

Branch: https://github.com/Asadalvi979/portfolio/tree/redesign/digital-universe · Draft PR: https://github.com/Asadalvi979/portfolio/pull/1 (base `master`, draft, not merged; `master` untouched at `ffff41a`).
Latest commit at time of writing this section: `24d3e4d` (Stage C fidelity push). This report update was pushed as commit `adbbdb3` (`docs: Final Fixes round — fixes, screenshots, fidelity, preview risk`); this follow-up line records that SHA, and the branch head is now `adbbdb3` unless a later commit follows.

**Correction to this report's earlier text:** §5 said the captured screenshots were "not in the repo … after which the Galaxy/Project World code gets wired to them". The wiring is now done (below) — the only thing still missing is the PNG files themselves. §7's "no visual/browser testing", "reduced motion verified by code only", and the two documented risks are likewise superseded by this section. Nothing in this section redesigns anything: Stitch remains the visual authority.

### Fixed in this round

**Stage A — technical fixes** (remote `f716d9b`):
- Dashboard `technologies` crash fixed: `src/lib/project-fields.js` normalizes missing/null/invalid values to `[]`; wired into the dashboard list, edit form, submit, and the API POST/PUT sanitizer, so a bad value can never be stored. 32/32 unit assertions pass.
- Client props audit: new `src/lib/public-project.js` serializes only the public fields needed for rendering (id, slug, title, description, category, normalized `technologies`, allow-listed links, local-path images, case-study fields, features, screenshots, one level of sub-projects). Verified by marker test: a marker field appears in `/api/projects` but not in page HTML; the stale Railway URL now appears 0 times in page source.
- Dead code removed (grep-verified, 12 files): `AboutPreview` (held the obsolete "Coding Hours 2000+" stat), `Counter`, `FeaturedProjects`, `FloatingIcons`, `Footer`, `HeroSection`, `Navbar`, `ProjectCard`, `ServicesSection`, `TechStackSection`, `ThemeToggle`, `Timeline`; orphaned FloatingIcons CSS removed. No `1264`/`2000+`/coding-hours remnants remain in `src/`.
- SEO metadata corrected: layout description + JSON-LD now say "Django, PHP, JavaScript, and MySQL"; keywords dropped "React Developer"; `knowsAbout` dropped React/Next.js. All replacements verified against `skills.json` / `techStack.json` / `projects.json`. Homepage HTML contains 0 occurrences of "React".
- Dynamic content re-verified on the local production build (JSON fallback, no KV vars): 0/1/2/10-project variations, string/null `technologies`, non-array file — all render without crashing; data files byte-identical after testing; production Redis never touched. APIs, auth, and DB behavior unchanged.
- Deliberately left: `gsap` dependency still in `package.json` (unused since HeroSection was deleted; removing it needs a lockfile regen); dashboard tech-stack icon picker still lists `react`/`typescript`/`nodejs` (admin-only icon choices, not a public claim); dashboard record-count cards kept (admin-only counts of real records).

**Stage B — screenshots** (remote `b9bdd7e`):
- Binary-upload investigation: no connector path exists. Snapshot push is UTF-8-only by definition; `create_or_update_file` explicitly forbids base64 content; a full `github list-tools` read (46 tools) found no release-asset, blob, or other binary write path. No bypass attempted, no credentials used. The GitHub web upload is the only route — it needs the live browser, which subagents cannot operate; the main agent must arrange it, or the owner uploads the ZIP contents himself.
- ZIP ready: `digital-universe-project-screenshots.zip` (1,331,164 bytes, workspace `screenshots/` folder) — exactly the 5 verified PNGs with unchanged descriptive filenames. Destination paths: `public/projects/campnect-desktop.png`, `public/projects/campnect-mobile.png`, `public/projects/campnect-login-desktop.png`, `public/projects/green-mart-desktop.png`, `public/projects/green-mart-mobile.png`.
- Integration done and browser-verified: new `ProjectVisual.jsx` renders the real `<img>` when the file loads and swaps to the labelled illustrative preview on any failure (both `onError` and a post-mount ref check — `onError` alone missed pre-hydration 404s). Galaxy Map preview, Visual Gallery cards, Project World cover and Interface Gallery all use it; FoodLynk and rgb-color-screen keep labelled previews (no live site exists for either). Verified twice in the browser: with PNGs absent (zero broken images, fallbacks render) and with PNGs temporarily present (real screenshots render, "Real screenshot" captions, zero PNG 404s; temp files removed afterwards).

**Stage C — fidelity, animation, final testing** (remote `24d3e4d`):
- Real-browser testing: production build run locally, Playwright/Chromium, every destination captured at 1440×900 and 390×844 (workspace `fidelity/` folder). Zero JS `pageerror`s on any page. Only 404s are the local-only `/_vercel/insights/script.js` (served by Vercel in production) and the not-yet-uploaded `/projects/*.png` requests (handled by the fallback).
- Fidelity fixes found on screen and fixed (all re-verified after rebuild): (1) **Tailwind opacity utilities were silently missing** — universe colors were bare `var(--color-*)`, which Tailwind 3.4 cannot combine with `/NN` modifiers, so all 68 opacity utilities were dropped from the built CSS (empty destination discs, transparent surfaces). Fixed with `--color-*-rgb` triplets + `rgb(var(--color-*-rgb) / <alpha-value>)`; post-fix the disc gradient and hero border/background measure the intended token values. (2) Nav now Stitch order everywhere (Origin, Projects, Skills, Journey, About, Contact) — Skills was missing. (3) Custom cursor no longer sits visible at (0,0) on first paint; recolored champagne. (4) Mobile grid blowout fixed (explicit `grid-cols-1` base tracks; orbit button now 350px at 390px viewport). (5) Global 404 restyled in universe tokens (champagne Cormorant "404", starfield).
- Animation — all observed RUNNING, not code-only: homepage entrance settles (600ms), UniverseMap dims/scales then navigates after ~450ms (instant under reduced motion), planet hover/selection swaps previews with 600ms orbital drift, Map/Gallery/List switching works, constellation stars ignite and panel switches (keyboard verified), Journey filter chips work, page transitions enter-only 320ms, mobile menu staggers with Escape/focus-return, reduced motion shows identical content with no movement. Nothing excessive, fade-only, or needlessly delayed found.
- Final tests (local running build): all 8 destinations 200 at both widths; project selection + routes work; no page-level horizontal overflow at 390px; Journal absent from nav at 0 posts with honest empty state on `/blog`; contact form shows all 4 inline errors on empty submit and the invalid-email message, with 0 form POSTs (route confirmed POST-only via a 405 GET probe); resume renders; keyboard focus shows the 2px champagne outline; `/login` renders, `/dashboard` 307s to `/login` without a session.

### Vercel preview — NOT verified (owner action needed)

- The Vercel connector exists but is **not connected** to Muse (`vercel status`: `not_connected`); no deployments could be listed. The PR page text fetch shows no Vercel bot comment (it cannot render the Checks tab), so "no preview observed" is not proof none exists. **No preview URL is reported here — none was verified, and none was guessed.**
- Owner instructions (exact steps, PR page + Vercel dashboard Deployments tab, how to confirm Environment = Preview and the domain is `*.vercel.app`, never `asadullahsadiq.me`): workspace file `vercel-preview-instructions-2026-12-11.md`.
- **Redis warning (confirmed by code, HIGH):** `src/lib/apiHelper.js` gates Redis on `VERCEL_ENV === "production" || NODE_ENV === "production"`, and `NODE_ENV` is `"production"` on Vercel Preview builds too — the code comment says "Production (and preview) use Redis". The login route connects to Redis whenever the KV vars are set, with no environment check at all. **If `KV_REST_API_URL` / `KV_REST_API_TOKEN` are exposed to Preview (Vercel's default scope), any dashboard write on the preview writes directly into production Redis, and the contact form on the preview would send real emails.** Before using the preview dashboard, scope `KV_REST_API_URL` and `KV_REST_API_TOKEN` (and ideally `ADMIN_EMAIL`/`ADMIN_PASSWORD`, `AUTH_SECRET`, `RESEND_API_KEY`) to Production-only in Vercel (Project Settings → Environment Variables), then redeploy the preview — after that the preview falls back to the bundled JSON files and cannot touch production data. Until then: browse public pages only; do not log in to `/dashboard` and do not submit the contact form on the preview. No writes were tested on any preview.

### Project-link corrections (prepared, NOT written to data)

Workspace file `project-link-corrections-2026-12-11.md` (owner dashboard review): CampNect Live stored value is the stale Railway host → correct to `https://camp-nect.vercel.app/`; FoodLynk Code URL is the profile root → correct to `https://github.com/Asadalvi979/foodLynk` (verified via GitHub connector: public repo, default branch `main`, updated 2026-03-21; no live deployment known — Live stays `#`); Green Mart + rgb-color-screen demo links broken → hide-until-fixed (if Green Mart gets a record, use `https://green-mart-grocery.vercel.app/`, verified 200). Rendering already hides invalid/missing links (link-guard evidence table in the file).

### Remaining limitations

- Vercel preview URL unverified (see above); no Firefox/Safari testing; no real-device testing.
- `/projects/3` (Green Mart) 404s locally — Green Mart lives only in production Redis; local JSON has only CampNect (1) + FoodLynk (2). No record was invented. Its wiring is verified by code + Stage B serializer evidence.
- CampNect "View Live Demo" button is missing until the dashboard data fix (stored URL is the stale Railway host, correctly suppressed by the allow-list). FoodLynk has no link buttons until its data is fixed (stored live `#`, stored GitHub profile root — both correctly suppressed).
- Origin composition is a documented structural deviation from Stitch: the site stacks the hero above the map section on a scrolling page; Stitch centers the hero inside the orbital field (fixed 1024px mock). Restructuring would be a redesign, not a small fix.
- Dashboard edit-form click-through not browser-tested (no login attempted); `gsap` dependency left in `package.json` (unused).
- Rollback is unchanged: delete the branch; `master` is untouched at `ffff41a`.
