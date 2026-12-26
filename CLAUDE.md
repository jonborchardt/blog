# CLAUDE.md — Always Shippable

Rules and invariants for agents working in this repo. Procedural workflows live in `.claude/skills/`; keep this file short.

## What this is

A statically generated technical blog (Astro 7 + React islands + MDX + Tailwind/shadcn) deployed as a GitHub Pages **project site** at `https://jonborchardt.github.io/blog/`. It is designed to be an agent-authored publishing system: explicit contracts, typed registries, build-time failure for invalid content.

## Architecture boundaries

- **Astro owns** pages, routing, layouts, content loading, metadata, static rendering.
- **React is only for genuinely interactive islands** (demos, visualizations, archive search). Never hydrate a whole page. No React Router, no SPA. A prose/code/SVG article must ship ~zero client JS.
- **Static first.** Prefer semantic HTML + CSS → SVG → React DOM. No charting library unless a concrete post needs one.
- Theme toggle, nav, footer are plain Astro + a tiny inline script — do not React-ify them.

## Theme (one source of truth)

- All colours, type sizes, radii, widths and layout ratios live in `src/styles/global.css` (`@theme` tokens, `:root`/`.dark` values, `@utility` classes). Components and pages use only Tailwind classes backed by those tokens (`text-primary`, `border-warning`, `text-display`, `text-featured`, `text-title`, `eyebrow`, `max-w-prose`, `aspect-card`, `grid-cols-thumb`, …). No hex/oklch literals, no `text-[…]`/`bg-[…]`/`aspect-[…]` arbitrary values, no inline `style` colours or sizes outside `global.css`.
- A class combination repeated in 2+ files (a label style, a list-row layout) becomes a token or `@utility` in `global.css`, not a copy.
- Renderers that cannot read CSS variables (OG card, hero SVGs) take hex from `src/styles/theme.ts` — the only other place a colour literal may appear. Change `global.css` first, then mirror there. `src/assets/logo.svg` is the single logo source (header, favicon copy, OG card).

## URLs and base path

- `astro.config.mjs` sets `site` + `base: "/blog"` + `trailingSlash: "always"`.
- **Never hardcode `/blog/`.** Build links with `href("/path/")` / `absoluteUrl()` from `src/lib/url.ts`. Never create `src/pages/blog/`.
- Post URLs are flat: `/<slug>/`. Reserved route names live in `src/lib/reserved-slugs.ts` (`all-posts`, `series`, `about`, `legal`, `admin`, `404`, `og`, `llms.txt`, `search-index.json`, `rss.xml`, `robots.txt`, `sitemap-index.xml`, `museum`, `projects`); add there whenever a new top-level route is created.

## Content contract

- Posts live in `src/content/posts/<dir>/index.mdx`. Entry id = `<dir>`; slug = `slug` frontmatter or `<dir>`. Slugs are kebab-case. Scaffold with `npm run new-post -- <slug> …` (validates slug/series/tags, computes `seriesOrder`, always `draft: true`).
- Shared MDX primitives (Callout, Figure, Tabs, …) are catalogued in `src/components/blog/README.md`; use them instead of ad-hoc markup.
- Internal links in MDX are root-relative (`/some-post/`, `/all-posts/`); the build prefixes the base.
- Diagrams: hand-drawn pictorial SVGs colocated with the post, rendered inline and wrapped in `VizFigure` (design language + verification in skill `create-visual`). **Never `mermaid` fences** — the build does not render them. Math: `$`/`$$` (remark-math), rendered at build time.
- Post-specific assets and components stay in the post directory (`./components/*.tsx`, `./*.svg`). Do not promote them to `src/components/blog/` unless reused by 2+ posts.
- Frontmatter schema: `src/content.config.ts`. `series` must be a key of `src/config/series.ts`; `tags` must be keys of `src/config/tags.ts`. Add to the registry first, then use.
- `seriesOrder` requires `series`; when adding to a series without an explicit order use `max(existing) + 1`.
- `draft: true` = dev-only. Drafts never appear in the production build, listings, RSS, or sitemap. Do not add any production draft-preview mechanism.
- Frontmatter dates are calendar dates in UTC; render them only via `formatDate`/`isoDate` in `src/lib/dates.ts`.
- **No em dash (`—`) in anything a reader sees**: post prose, frontmatter, captions/alt/`summary` text, SVG label text, component copy. Reword with a colon, comma, parentheses, or a new sentence — never just delete. A YAML `description` that gains a colon must be double-quoted; a table "no data" cell is `n/a`. Exempt: historical records (`Details` transcript content, `public/museum/`) and internal `research/` briefs.
- **American spelling in anything a reader sees** (color, center, labeled, gray, meter); code identifiers keep their own spelling. Voice is friendly and authoritative, first person, contractions on, evidence-dense, and a post is as long as its ideas earn and no longer; the spec is the **Voice** section of skill `write-post`, and it applies to series descriptions and site pages too.
- Every post has a `hero` (1500×600 — 2.5:1, enforced by `validatePosts` — next to `index.mdx`, meaningful `alt`); it shows full-width on the post and listings crop it to the centre 60% (`aspect-card` + `object-cover`), so the key content must live in the centre. `npm run new-post` copies `src/assets/hero-placeholder.png` as `./hero.png` — replace it: unless an image was supplied, draw one via skill `create-hero` (`hero.svg` → `npm run render-hero -- <slug>`). Every series sets its own fresh `hero` in `src/config/series.ts` (`src/assets/series/<id>.png`, same contract, rendered via `npm run render-hero -- series/<id>`); never a post's hero — series pages fail the build without one.
- `heroVideo` (`{ youtube: <11-character id>, title }`, song notes) turns the post's hero into a play link that opens the video in a `<dialog>`; nothing loads from YouTube until it is clicked, and the raw-markdown copy links the video instead.
- Colocated images: use Markdown `![alt](./file.png)` or `<Image>` from `astro:assets`; never `<img>` for raster. SVG may use `<img>` with `width`/`height`/`alt`.
- Colocated audio: short clips live in the post directory and are `import`ed, then played through `SoundBite` (never a raw `<audio controls>`, never a literal path string: the build cannot see it). Every play button's accessible name says what it plays; the dist checks enforce both.
- Every page has an OG image; posts may set `ogImage` (1200×630) else a card is generated at `/og/<slug>.png` (`src/lib/og.ts`). `og` is a reserved slug.
- Site identity/nav/featured post: `src/config/site.ts`. Author: `src/config/author.ts`. Homepage intro prose lives in `src/pages/index.astro`; `/about/` and `/legal/` are static MDX pages under `src/pages/`.
- `src/config/{site,author,series,tags}.ts` are generated by the dev admin writer (`src/dev/config-writer.ts`) from `src/config/types.ts` schemas — edit values, not structure; comments live in `types.ts`. Nothing under `src/dev/` may be imported by production pages.
- Every page has a Markdown copy at its own path with `.md` for `.html` (`/projects/orch/index.md`), a `<link rel="alternate" type="text/markdown">` to it in its head, and a line in `/llms.txt` (sections Posts, Site, Series, Projects, Optional for the museum). A post's copy is its raw MDX (`src/pages/[slug]/index.md.ts`; drafts are gated by `getPosts`). Everything else is written after `astro build` by the `check-dist` integration from the built HTML, with builders in `src/lib/llms.ts`: never add the link or a copy by hand, and `/llms.txt` and the generated copies do not exist in dev. `404.html` is the one exemption; the dist checks fail the build for any other page missing its copy, link or `llms.txt` line.

## Projects (one-page ads)

- `/projects/` lists the registry in `src/config/projects.ts` (hand-edited, no admin UI; schema and checks in `src/lib/projects.ts`). Each id has a hand-built page `src/pages/projects/<id>.astro` made of `ProjectPage` + `FeatureRow` (`src/components/projects/`); a unit test fails when the pages and the registry disagree. Series pages name every project whose `series` or `madeWith` matches in one "Related projects" line under the part count (`ProjectIcon` + name), never as cards above the posts.
- A project page is an ad, not a post: short claims, drawn graphics, links to GitHub, YouTube (if set) and its series (shown only once the series has a post in the build). `madeWith` names a second series of things made with the project (strudel-bench: the songs); it adds a second button and a closing "Made with" box. Every claim must hold against the project's own repo. Blog theme only, no per-project colors.
- Ad copy: no count that will change (songs, clips, words, casts), no license or implementation trivia, never label a link "live". Link to the running thing where one exists. Every link that leaves the site opens a new tab (`target="_blank" rel="noopener"`). A link inside a sentence uses `text-link`, a block of code or commands `code-card`, a button `btn-primary`/`btn-outline`.
- Assets live under `src/assets/projects/`: hero `<id>.svg` → `npm run render-hero -- projects/<id>` (same 1500×600 contract), feature graphics in `<id>/*.svg` (design language of skill `create-visual`; decorative, so the text beside each carries the claim). Exception: every face or figure on the limner page is limner's own output, never a drawn imitation (`node scripts/limner-art.mjs <limner folder>` regenerates its PNGs and hero SVG).
- Logos are supplied by the project and used unedited (`ProjectLogo` is the one renderer; light + dark file); a project without one shows its name in the site's type. `icon` is the project's wordless mark, same supply rules, shown by `ProjectIcon` beside the name where a lockup would not fit. Never draw or recolor a logo; the one sanctioned derivation is a `currentColor` master's `-light`/`-dark` copies (only `currentColor` replaced by `#000000`/`#FFFFFF`, master kept beside them as `<id>-logo.svg`). Logos are sized by height (≥ 64 px), which keeps every lockup at or above its brand's minimum width (orch 104, worldlock 160, limner 180, strudel-bench and strudel-pack 192 px).

## Museum (preserved demos)

- Preserved 2001–2018 demo pages live in `public/museum/<id>/`, served verbatim — no makeover, no rewrites beyond a minimal `<head>` patch (title, description, og:image, `noindex`) so they pass the dist checks. The build adds the `text/markdown` head link and the Markdown copy in `dist/` only; the files under `public/museum/` stay as they are. Lobby: `public/museum/index.html`, which links every demo. One sanctioned exception: `fatal-encounters/` carries a clearly marked 2026 addendum (`update2021.js` + on-demand `encountersUpdate2021.js`, one script tag in `index.html`) that toggles the June-2014-to-2021 rows in and out of the live dashboard; the 2014 app files stay untouched.
- `public/museum/` is exempt from ESLint and Prettier (see `eslint.config.js`, `.prettierignore`) but **not** from dist checks or the W3C markup gate.
- Posts embed a demo with `MuseumEmbed` (`src/components/blog/MuseumEmbed.astro`): click-to-load teaser + iframe, so multi-MB baked-in datasets never load unasked.
- Every demo (and its lobby link) has smoke coverage in `e2e/museum.spec.ts` — add an entry when adding a demo.

## Validation (build must fail on invalid state)

- Frontmatter (content loader): Zod schema, unknown series/tags, `seriesOrder` without series, title ≤ 60, description 40–160.
- Cross-post (`validatePosts` in `src/lib/posts.ts`, run by every page that lists posts): duplicate/reserved slugs, duplicate `seriesOrder` within a series, hero not 2.5:1.
- Built output (`src/integrations/check-dist.ts` → `src/lib/dist-checks.ts`, after `astro build`): internal links and `#fragments` resolve, no root-relative links outside the base, every `<img>` has alt + width/height, every page has title/description/canonical/og:image, every page but `404.html` has its Markdown copy, one `text/markdown` head link to it and a line in `llms.txt`, no `admin/` output. External links checked after HTML checks: HTTP 404/410 fail the build, other failures warn; successes cached 7 days in node_modules/.cache. Set `SKIP_EXTERNAL_LINKS=1` to skip (offline builds). The build also runs the W3C Nu markup validator (vnu-jar) over all dist HTML — needs Java 11+ on PATH; markup errors fail the build (CSS messages ignored).
- Also: TypeScript (`astro check`), ESLint, Prettier, unit + e2e (axe WCAG 2.2 AA on every page).

Add new checks to `src/lib/dist-checks.ts` (post-build, HTML) or `validatePosts` (frontmatter) — not a new system. Messages must say what is wrong _and_ what to change.

## Dependencies

npm only. Prefer Astro built-ins, then existing deps, then nothing. Do not add a dependency for a possible future need. No analytics, comments, newsletter, tracking, runtime secrets, or server infrastructure — this is a static site.

## Quality gates

Before claiming done: `npm run validate` (typecheck + lint + format:check + unit tests) and `npm run build`. Together these are exactly the five `factory.json` checks (`typecheck`, `lint`, `format:check`, `test`, `build`); CI has two workflows: `.github/workflows/fast.yml` (job `fast`: typecheck, lint, format:check, unit tests) runs on every pull request, drafts included; `.github/workflows/deploy.yml` (job `build`) runs the same five plus `npm run test:e2e` on push to `main`, manual dispatch and non-draft pull requests, and deploys from `main`. `format:check` covers `README.md` and `CLAUDE.md` too. Run `npm run test:e2e` when touching layout, routing, or hydration. e2e serves the production build on port 4322; dev stays on 4321.

- Unit tests are colocated `*.test.ts(x)` under `src/` and `scripts/` (`vitest.config.ts`). Visual-check helpers: `scripts/svg-shot.mjs` (one SVG, light + dark), `e2e/shots.mjs` (pages of a preview).

## Agent maintenance rules

- The repo is run by orch: `factory.json` holds the checks a job must pass and makes GitHub CI the authority (`fast` before review, `build` before merge). `main` is protected (required CI check `build`, no direct push, no force-push): work on a branch and open a pull request. Where a skill says "push `main`" (`publish-post`, `wrapup`, `.claude/skills/README.md`), read it as "merge via pull request".

- Change the smallest surface that satisfies the task; keep conventions boring and deterministic.
- New shared MDX primitives go in `src/components/blog/` as `.astro` (static) unless interactivity is required.
- shadcn components go in `src/components/ui/` via `npx shadcn add <name>`; do not hand-edit them beyond styling.
- `/admin/` is dev-only (`getStaticPaths` returns nothing in prod). Never let it into `dist/`.
- **Bash tool on this Windows setup is `eval`-wrapped (Git Bash):** backticks, `$`/`${…}` and non-ASCII characters inside heredocs or arguments get expanded or fail the call (exit 127). For any content containing them, use the Edit/Write tools, or write a script to the scratchpad and run it. Keep Bash one-liners ASCII-only.
- Skills, not this file, hold step-by-step workflows: `.claude/skills/{write-post,create-series,create-hero,create-visual,review-post,publish-post,wrapup}` (index in `.claude/skills/README.md`).
