# Always Shippable

Thoughts on building always shippable systems, moving fast without breaking things, and making complex work simple and enjoyable.

Personal site of Jonathan Borchardt: technical blog, plus a museum of preserved 2001-2018 demos. Static site built with Astro, published to GitHub Pages at <https://jonborchardt.github.io/blog/>.

## Requirements

- Node 22.12+ (`.nvmrc` pins 24; `nvm use`)
- npm 9.6+
- Java 11+ on `PATH`: `npm run build` runs the W3C Nu markup validator (`vnu-jar`) over the built HTML
- Chromium for Playwright: `npx playwright install chromium`, used only by `npm run test:e2e` and the screenshot helpers (`e2e/shots.mjs`, `scripts/svg-shot.mjs`)

## Commands

| Command               | What it does                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `npm install`         | install dependencies                                                                                                |
| `npm run dev`         | dev server at <http://localhost:4321/blog/> (drafts and `/admin/` on)                                               |
| `npm run build`       | production build to `dist/` (offline: `SKIP_EXTERNAL_LINKS=1 npm run build`)                                        |
| `npm run preview`     | serve `dist/` locally                                                                                               |
| `npm run typecheck`   | `astro check` (strict TypeScript across `.astro`/`.ts`/`.tsx`)                                                      |
| `npm run lint`        | ESLint                                                                                                              |
| `npm run format`      | Prettier (write) — `format:check` to verify                                                                         |
| `npm test`            | Vitest unit tests                                                                                                   |
| `npm run test:e2e`    | Playwright + axe against a production build on port 4322 (`npx playwright install chromium` once)                   |
| `npm run new-post`    | scaffold a draft post: `npm run new-post -- <slug> [--title "…"] [--series <id>] [--tags a,b]`                      |
| `npm run render-hero` | render a hero: `npm run render-hero -- <slug>`, `-- series/<id>` or `-- projects/<id>` (`hero.svg` to 1500x600 PNG) |
| `npm run validate`    | typecheck + lint + format:check + unit tests                                                                        |

## Branding

- Logo: replace `src/assets/logo.svg` (rendered in the header; keep a square-ish mark with `width`/`height` attributes).
- Favicon: replace `public/favicon.svg`. Files in `public/` are served as-is under the `/blog/` base.
- No code change is needed for either. Placeholders are in place until the real files are dropped in. Optionally add `public/apple-touch-icon.png` (180×180) and link it in `src/layouts/BaseLayout.astro`.

## Social cards

Every post without a bespoke `ogImage` gets a generated 1200×630 card at `/og/<slug>.png` (built by `src/lib/og.ts` with satori + resvg — no browser). Non-post pages use the hand-made `public/og/site.jpg` (1200×630, replace the file to change it). The card font (IBM Plex Sans, OFL) lives in `src/assets/fonts/og/` and is used only for cards; pages keep the system font stack.

## Architecture

- **Astro 7** (static output) owns routing, layouts, content collections, metadata, RSS, sitemap.
- **React 19** is used only for interactive islands (`client:*` directives), including components embedded in MDX.
- **MDX** for posts. **Tailwind 4 + shadcn/ui (Radix)** for styling; light/dark/system theme with a persisted override.
- **Content**: `src/content/posts/<slug>/index.mdx` with colocated assets and components. Frontmatter is validated by the schema in `src/content.config.ts` against typed registries in `src/config/series.ts` and `src/config/tags.ts`. Cross-post checks (duplicate/reserved slugs, duplicate series order) fail the build.
- **Projects**: `/projects/` and one hand-built ad page per project (`src/pages/projects/<id>.astro`), driven by the typed registry `src/config/projects.ts` (checks in `src/lib/projects.ts`; an invalid registry fails the build). Series pages name their related projects in one line.
- **Drafts** (`draft: true`) render only in `npm run dev`.
- **Agent-readable**: every page has a Markdown copy at the same path with `.md` for `.html` (`/<slug>/index.md`, `/projects/<id>/index.md`, `/museum/<id>/index.md`), linked from its head with `<link rel="alternate" type="text/markdown">` and listed in `/llms.txt` ([llmstxt.org](https://llmstxt.org/) format). A post's copy is its raw MDX; the others, the head links and `llms.txt` are written from the built HTML after `astro build`, so they exist in the build only. The build fails when a page lacks any of the three (the 404 page is exempt).
- **Routes**: `/`, `/all-posts/`, `/<slug>/`, `/series/`, `/series/<id>/`, `/projects/`, `/projects/<id>/`, `/about/`, `/legal/`, `/museum/` (static, from `public/museum/`), `/llms.txt`, `/rss.xml`, `/robots.txt`, `/sitemap-index.xml`, `/search-index.json`, `/og/<slug>.png`, custom 404; `/admin/` exists in dev only.
- **Base path**: `astro.config.mjs` sets `site` and `base: "/blog"`; links are built with `href()` from `src/lib/url.ts` so nothing hardcodes `/blog/`.

```
src/
  assets/        logo, portrait, hero placeholder, series heroes, project art (projects/), diagrams, OG card fonts
  config/        site, author, series, tags, projects (typed registries)
  content/posts/ one directory per post
  components/    blog/ (shared MDX primitives), projects/ (project page blocks), ui/ (shadcn), site chrome
  dev/           dev-only admin (config writer + Vite plugin); never imported by pages
  integrations/  check-dist (runs the dist checks after astro build)
  layouts/       BaseLayout (head/meta/JSON-LD/theme), PageLayout (MDX pages)
  lib/           posts (loading + validation), url, seo, og cards, search core, dist checks
  pages/         routes
  styles/        global.css (Tailwind + design tokens)
public/museum/   preserved 2001-2018 demos, served verbatim (lobby: index.html)
e2e/             Playwright specs: smoke, article, primitives, seo, archive, budget, keyboard, museum
.claude/skills/  agent workflows: write-post, create-series, create-hero, create-visual, review-post,
                 publish-post, wrapup
scripts/         new-post, config regeneration, hero and SVG rendering (render-hero, svg-shot), limner-art
```

## Validation

`npm run build` fails on invalid content, and says how to fix it: frontmatter schema violations (title 60 characters max, description 40-160), unknown series/tags, duplicate or reserved slugs, duplicate series order, a hero that is not 2.5:1, and, after the HTML is emitted (`check-dist`): broken internal links or `#fragments`, links not under the base, images without alt/width/height, audio clips that do not resolve or play buttons without an accessible name, pages missing title/description/canonical/og:image, any admin output, W3C markup errors (Nu validator), and external links that return HTTP 404/410 (other failures only warn; skip with `SKIP_EXTERNAL_LINKS=1`). `npm run validate` covers types, lint, formatting and unit tests; `npm run test:e2e` runs axe and behaviour tests against a production preview.

## Local admin (dev only)

`npm run dev` serves `/blog/admin/`: forms for site identity, navigation, featured post, author profile and links, series and tags. Each Save validates against `src/config/types.ts` and rewrites the matching `src/config/*.ts` immediately (Prettier-formatted, byte-identical to `npm run format`); the dev server hot-reloads. Deleting a series or tag still used by a post is refused with the list of posts. Posts are not editable here; there is no undo (use git). The route is never built (`npm run build` and e2e assert `dist/` has no `admin/`). `node scripts/regen-config.mts` rewrites all four files through the same template.

## Performance

Lighthouse (mobile preset, production preview, 2026-08-17): home, prose post, interactive post and archive all score 100 for Performance, Accessibility, Best Practices and SEO. `e2e/budget.spec.ts` enforces the JS budget: static pages load zero JavaScript files; the archive loads only the React island bundle (< 120 KB gzipped). `e2e/keyboard.spec.ts` covers the keyboard tour (skip link, header, toggle, tabs, details, copy button, anchors) and reduced motion.

## Deployment

CI has two workflows. `.github/workflows/fast.yml` (job `fast`) runs typecheck, lint, format check, and unit tests on every pull request, drafts included. `.github/workflows/deploy.yml` (job `build`) runs the same checks plus build and e2e on every push to `main`, manual dispatch, and pull requests that are not drafts (marking a draft ready starts it), then deploys `dist/` to GitHub Pages from `main`. In the repository settings set **Pages → Source → GitHub Actions**. No secrets required.

The repository is run by orch. `factory.json` lists the checks a job must pass and makes GitHub CI the authority: a job's pull request waits for `fast` before review and for `build` before merge. `main` is protected by the "main protection" ruleset: the required status check is `build` (the `deploy.yml` job above), with no direct push, no force-push, and no deletion, so every change lands through a pull request.

## Agents

Most content here is written by coding agents. `CLAUDE.md` holds the invariants, `.claude/skills/` the procedures (write → review → publish), `src/components/blog/README.md` the authoring vocabulary. The build is the reviewer of last resort: it fails with a message that says what to change.
