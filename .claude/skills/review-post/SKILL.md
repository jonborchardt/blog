---
name: review-post
description: Review a post before publishing — contracts, accessibility, links, SEO, both themes and three widths — and produce a findings list. Use after write-post or when asked to review/check a post.
---

# review-post

Output: a short findings list (blocking / should-fix / nits), each with file:line and the fix. Do not silently rewrite the post; fix only what the author asked for.

## Authority review

If the post frontmatter has `authority`, this is the **validation pass** of the contract in `write-post` → Authority — one substantive call on the finished draft, not another discovery round.

Send the expert the artifact to judge directly — the post's factual claims, terminology, quantitative values, and each meaningful visualization's semantics (data, labels, relationships, states/thresholds, and its `name`/`summary` takeaway) — and point it at the domain brief (`src/content/posts/<slug>/research/brief.md`) so it can check the draft against what it previously asserted. No brief (a post written before this workflow): the expert validates the post directly against repo evidence in that same single call; save its corrected facts/data/semantics as the brief for future edits. Ask it to confirm or correct against repo evidence (citing it), flag anything that creates a wrong mental model, and name important omissions or caveats. When other published posts share this `authority`, include cross-post consistency in the ask — the same fact must not be told two different ways across siblings. Do not send it presentation concerns — styling, spacing, responsive layout, typography, theme, accessibility mechanics, MDX conventions are blog-side. Do not substitute your own interpretation for what the expert can verify.

## Automated (run these; they catch most contract issues)

1. `npm run validate` — types, lint, format, unit tests.
2. `npm run build` — frontmatter schema (title ≤ 60, description 40–160, registry ids, series order), then `check-dist`: broken links/fragments, base path, image alt/size, SEO essentials. Read its messages verbatim; they say what to change.
3. `npm run test:e2e` when the post adds a primitive, an island, or anything layout-affecting (axe on every sitemap URL, 360px overflow, JS-budget checks).

## Read-through (the machine can't judge these)

- **Frontmatter**: slug is what the URL should be forever; description reads as a search snippet; tags are the right ones (registry list in `src/config/tags.ts`); series/`seriesOrder` sensible; `publishedAt` is the intended date; hero has meaningful `alt` and is 1500×600 (2.5:1) with everything essential inside the centre 60% (listings crop to it); `authority` points at the repo that owns the post's domain facts.
- **Structure**: one idea per post; headings `##` → `###` in order; TOC (≥3 headings) makes sense on its own; no heading inside `Comparison`/`Tabs`. Every heading is a subject or a claim, not a mood ("What works where" is a finding; "What the public site cannot do" is a heading), and its section answers it in the first paragraph.
- **Primitives**: used per `src/components/blog/README.md` "when to use which"; Tabs only for equivalents; Details for optional depth; nothing styled ad hoc.
- **Accessibility**: images/SVG/diagrams have real alt/description; links have meaningful text; code samples are explained; colour is never the only signal; islands work by keyboard.
- **Visual pass**: `node e2e/shots.mjs <outdir> <slug>/` against a preview (or the dev server) → look at 360 and 1280 in light and dark; check tables/code scroll rather than overflow, and diagrams/figures fit without any scrollbar (a scrolling visual is a finding: redraw it, don't wrap it); check the OG card `dist/og/<slug>.png` after a build.
- **Voice**: check the post against `write-post`'s **Voice** section. Positive checks first: it reads as the builder talking to a colleague (first person where it was them, contractions on, a little warmth, no stiffness); every claim carries a receipt the reader can check; the opening says what this is and why they'd care; the ending lands on what to do with it, not on a limits list or a trailing figure; American spelling in everything a reader sees (color, center, labeled, gray). Length: list the ideas the post delivers and check each section exists because an idea needs it; a section that pads, repeats, or carries an idea that doesn't earn its place is a finding (cut, don't trim around it), and a post past about 2,000 words with ideas that stand alone is a split candidate. Then the cut-on-sight list. Pre-announcing openers ("here is the rule that…", "the interesting part is…"), counted teasers ("Two honest limits", "it has four faces"), self-congratulation ("the rule I am most pleased with"), self-narration ("the rule I did not expect", "it took a long time to see"), passing grades on the design ("what the design gets right is", "no new mechanism", "the numerals earn their keep"), announced honesty ("I want to be clear-eyed about this", "the honest version", "the honest footnote"), imagined authorities ("a trained listener would say", "a trained ear hears"), appeals to tradition ("the oldest trick for", "the classic move"), announced significance ("two rows on that chart are why the tool exists"), "Why it matters:" labels, and bug post-mortems nobody asked for are all findings, in prose and in `summary`/`description` text alike. A sentence whose only job is to introduce the next one, or to award marks rather than state a fact, gets cut.
- **Reading flow**: opening says why it matters; ending closes; no placeholder text (`REPLACE ME`, lorem). Grep the post directory for `—` (index.mdx, SVGs, components; `research/` and Details transcript content exempt) — any hit is a finding: reword, don't just delete.
- **Domain correctness**: incorporate the authority agent's findings. Semantic errors or stale domain facts are blocking even when the implementation/build is clean. Also flag volatile phrasing tied to the authority repo's moving state — exact counts of growing things, "the most recent X", predicted next steps — and hedge or timestamp it (see `write-post` step 2).

## Hand-off

If everything is green: `publish-post`. Otherwise return the findings list.
