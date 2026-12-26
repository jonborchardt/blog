---
name: write-post
description: Use when asked to write, draft, or add a post/article, or to revise/improve/expand an existing one. Produces the complete draft — prose, its own diagrams/charts/schematics, hero, validated build — with no further prompting.
---

# write-post

Invariants are in `CLAUDE.md`; component API is in `src/components/blog/README.md`. This skill is the procedure.

## Inputs to settle first

- **slug** (kebab-case; becomes `/<slug>/`), **title**, **description** (40–160 chars: a good search snippet), **tags** (ids from `src/config/tags.ts`), optional **series** (id from `src/config/series.ts`; the scaffold assigns `seriesOrder = max(existing published) + 1`), and **authority** (path to the repository that is authoritative for this post's domain facts). Need a new tag/series? Add it to the registry first (`create-series` for a series).
- `authority` is required for a new technical/project post. Put it in `index.mdx` frontmatter. Example: `authority: 'F:\github\retire-sim'`.

## Authority

This section is the shared contract; `create-visual`, `create-hero`, and `review-post` reference it rather than restating it.

When `authority` is present, treat that repository as the **domain expert**, not merely a fact-checking source. It owns domain truth and domain judgment: what the story actually is, what matters and what is misleading, behavior, terminology, data meaning, technical claims, evidence, caveats, and the semantics of every visual. The blog repo owns the artifact: structure, prose, MDX/React implementation, visual design, accessibility, and presentation. The expert agent operates inside the authority repo — it inspects its repo-local `CLAUDE.md`, source, tests, docs, data, experiments, and instructions as relevant, and makes domain decisions rather than merely returning files. When the repo's own docs and its code disagree, **code wins**: verify claims against code (or by running it) and note the doc staleness in the brief. Do not independently reinterpret implementation details it can inspect.

Expert-call lifecycle for a normal post — maximize information per call:

1. **One substantial investigation pass** (step 2 below) producing a **domain brief**, saved to `src/content/posts/<slug>/research/brief.md`, that everything downstream works from.
2. Blog side writes prose, builds visuals and hero from the brief — no expert calls for anything the brief covers.
3. **One validation pass** on the substantially finished draft (`review-post`).
4. Blog side fixes findings.

An additional call is justified only when genuinely needed: the expert flagged an ambiguity, authoritative data wasn't available at brief time, implementation surfaces a new domain question, or a correction materially changes a claim or visual. The expert may satisfy a data or asset need by running the authority repo's own tooling (renders, pinned metric/simulation runs) rather than only reading files — record the reproduction commands in the brief. Never send the expert styling, spacing, typography, responsive layout, theme usage, accessibility mechanics, or MDX/component conventions — those are blog-side.

## Voice

Friendly and authoritative. The author built the thing, knows it cold, and is glad you came by to
hear about it. Write the way that person talks to a sharp colleague over coffee: plain spoken
English, first person, contractions on, and every claim backed by something the reader can check.
This applies to post prose, frontmatter `description`, captions, `VizFigure` `summary` text, series
descriptions and site pages alike.

**Sound like a person.** Say "I" when it was you: what you built, what you chose, what you got
wrong, what you'd do again. Use contractions everywhere speech would ("it's", "doesn't", "I'd").
Pick the short word. Let a little pleasure show when something worked ("I use it constantly", "this
is the part I like"), and a little regret when it didn't. Warmth is a sentence that notices the
reader, not an exclamation mark: "If you've ever lost a day to this, the next section is for you."

**Stay authoritative.** Warmth never softens a fact. State what the system does in the present
tense, name the mechanism, show the number, quote the rule verbatim, link the source. Hedge only
where the claim is actually uncertain, and then hedge specifically ("at last count", "on one
machine, for a week") rather than vaguely ("may", "somewhat", "arguably"). When you're guessing,
say "I think" and move on.

**Evidence density stays high.** A paragraph that makes a claim carries its receipt: a figure, a
quote, a snippet, a dated screenshot, a link. If you can't produce one, either go get it or drop the
claim.

**Open warm and specific; close for real.** The first lines say what the reader is looking at and
why they'd care, in the author's own words, without a wind-up. The last lines land somewhere: what
you'd tell a friend to do with it, what you're keeping or dropping, what's next. Never end on a list
of limits or a trailing figure; never end with a summary of what the reader just read.

**American spelling.** color, center, organized, labeled, gray, meter. Code identifiers keep their
own spelling.

**Length follows the ideas.** A post is exactly as long as the ideas that earn their place, and no
longer. Before drafting, list the ideas the post exists to deliver. Each one gets the space it needs
to be understood and believed, with its evidence, and not a sentence more. An idea that doesn't
earn its place gets cut, never padded around to make the post feel substantial. A very short post is
fine. The longer a post gets, the more each additional idea has to justify being there instead of in
its own post; when the list is long and the ideas stand on their own, split into two posts rather
than one long one. As a smell test, a draft past about 2,000 words should make you re-check the
list. Section headings follow the same rule: a section exists because an idea needs it, not to give
the table of contents a shape.

An exemplar paragraph, in this voice:

> I gave the agent my inbox. When I walk away from a session now, I tell it to switch to
> unattended operation and ask me by mail for anything it can't decide alone. The question shows
> up on my phone with three options and a recommendation, I type `A`, and the session picks the
> work back up. It's a week old and running on one machine, so I'm not claiming more than that.
> But it's carried real questions and one real release, and I'm keeping it.

### Cut on sight

The patterns below read as machine-written. Cut them in a new draft and in a revision.

**Never pre-announce.** Do not tell the reader what is coming and how to feel about it and then show
it. Show it.

| Instead of                                                                        | Write                                 |
| --------------------------------------------------------------------------------- | ------------------------------------- |
| "And here is the rule that makes the holes trustworthy rather than embarrassing:" | the rule                              |
| "And here is the bug that proves it"                                              | the mechanism, in plain present tense |
| "The interesting part of that grid is the empty cells."                           | "The empty cells are on purpose."     |
| "And then there is the line that summarizes a piece better than any paragraph."   | "The last line it prints is the arc:" |
| "Which brings me to the mechanism I like best."                                   | the mechanism                         |

**No counted teasers.** "Three ideas carry the whole thing." "It has four faces." "Two honest
limits." "Two honesty notes." "Two parts against thirteen." The number adds nothing the reader
cannot see, and the sentence exists only to fill the gap before the real one. Delete it and let the
items start. A count inside a working sentence is fine ("Four parts: a kick, a snare, hats, and a
bass line in E phrygian").

**No self-congratulation.** "The rule I am most pleased with." "A small thing that shows someone
thought it through." "The system gets both right in the same sentence." State the thing; the reader
decides whether it is clever.

**Do not narrate your own noticing.** "The rule I did not expect." "One rule sorts every control on
the page, and it took a long time to see." "The one that took the longest." "It was deliberately not
installed." The reader wants the rule and why it holds, not the story of you arriving at it. Say
what the thing does and what it is for: "That works because of a rule in the request builder:".
(`deliberately` and `on purpose` are fine where they carry a real claim: "thirty-two cells are
deliberately empty", "the verdict is deliberately not a stronger claim than that".)

**A heading is a subject or a claim, never a mood.** "Listening notes into a request" and "What
works where" tell the reader nothing; "Notes you pin while listening become the next request" and
"What the public site cannot do" do. If the heading needs the first paragraph to explain it, it is
not a heading. And the section has to answer its own heading first: a section called "What the
public site cannot do" opens with what it cannot do, not with everything that works.

**Never announce your own honesty.** "I want to be clear-eyed about this, because the piece is
better than my ability to defend it and overselling it would cost more than the honesty does." "This
post is the honest version." "The tool is honest about its proxies, and so should this post be."
"The honest footnote is…" Claiming candor is not candor, and a reader who is about to be told the
limits does not need warming up for it. Delete the announcement and state the limit: the section
heading ("What it cannot do") plus the limits themselves do the whole job. Same for congratulating
the work on its restraint ("the tool says so rather than pretending") where the behavior alone
would carry it.

**No imagined authorities.** "A trained listener would say it is…" "A trained ear hears parallel
fifths." "Any engineer knows…" You are putting your own judgement in a stranger's mouth to borrow
credibility for it. Own it ("I think it is…") or state the fact without the witness ("There are
parallel fifths across the whole piece").

**No appeals to tradition.** "The oldest trick for a bass and a kick that want the same air is…"
"One main reverb is the oldest advice in mixing." "The classic move here is…" The age of a technique
is not evidence and the reader cannot check it. Either name who does it and when ("mixing engineers
have worked that way for decades, on one main reverb") or drop the framing and just describe the
technique.

**Do not announce significance instead of showing it.** "Two rows on that chart are why the tool
exists." "Here is why any of this exists." The rows either make the case or they do not; telling the
reader they are about to be convinced does not help. Cut the sentence and start on the evidence.

**Do not grade the design in passing.** A sentence whose job is to award marks rather than say what
is true: "I would rather have this than a system that pretends." "What the design gets right is…"
"The numerals earn their keep." "No new mechanism." "And one that is a principle rather than a
pattern match." "That turns out to be a useful diagnostic rather than a limitation." Cut the verdict
and keep the fact: "A verb runs through the same resolver, prints the same per-axis report, and
lands on the same undo stack as a slider drag" already tells the reader nothing new was built. The
same goes for over-written metaphors reaching for the same effect ("a guess wearing the costume of a
feature" is "a guess").

**No label before a sentence that can stand alone.** "Why it matters: the abstraction is
falsifiable" is "The abstraction is falsifiable." Same for "The load-bearing decision." and "The
thing I did not expect:" as standalone fragments.

**Do not open cold.** The first line of a post, and of any section that introduces something new,
has to say what the reader is looking at. "Here is a complete piece of music, in eight lines:" names
neither the language nor the point. "Strudel is a live-coding music language that runs in a browser.
Eight lines of it make a complete piece:" does.

**Cut what no reader asked for.** Byte counts of a snippet, build tooling ("no bundler, no build
step beyond copying files"), deploy plumbing, the commit message that fixed a bug and its
before-and-after numbers. A bug is worth space only when the reader will hit it; the rule that came
out of it is worth one sentence.

**Show the artifact you are describing.** If the sentence says four lines become thirty-seven, print
the four and print the thirty-seven. A transformation the reader cannot see is a claim.

**Retire the tic phrasings.** "X is not a defect to be fixed; it is the shape of the problem."
"which is exactly what you would expect." "which is exactly where it should." "the tell is." "is
structural rather than a nice-to-have." "which is its own small lesson." Each is a shape rather than
an observation. Rewrite as a plain statement of what is true.

**Superlatives earn their place once.** "the sharpest case", "the best detail", "the line that
matters": at most one per post, and only where you would defend it out loud.

## Steps

1. Scaffold: `npm run new-post -- <slug> --title "…" [--series <id>] [--tags a,b]`. It refuses reserved/duplicate slugs and unknown series/tags with a fix message. The post starts as `draft: true`; leave it that way. Add the required `authority` field to the post frontmatter.
   **Revising an existing post:** skip this step; add `authority` to its frontmatter if missing, and the published post is the author material for step 2 — everything else (brief, visual pass, review) is the same. If `research/brief.md` already exists, work from it and re-ask the expert only for what it doesn't cover.
2. If `authority` is set (any technical/project post), delegate one substantial investigation to the authority agent before writing (see Authority). Give it the author's material (outline, notes, or draft) and ask for a **domain brief**: the strongest overall story and what is surprising or worth emphasizing; the important technical ideas; factual corrections and missing context in the supplied material; key terminology and caveats; which claims deserve evidence, with that evidence; and its proposed visuals — for each quantitative one, all authoritative data and semantics needed to build it correctly (values, units, what each axis/series means, thresholds); for each conceptual one, the states, relationships, ordering, transitions, and caveats. Save the brief verbatim to `src/content/posts/<slug>/research/brief.md` — it stays on this machine (`research/` is git-ignored: a working document, never committed) and is what visuals, hero, and review work from instead of re-asking; a later targeted expert answer gets appended there too. Then write `src/content/posts/<slug>/index.mdx`:
   - Real prose for a technical reader; open with why it matters; body headings start at `##` and never skip levels. Hold every paragraph against **Voice** above before moving on.
   - No em dash (`—`) anywhere a reader sees it — prose, frontmatter, captions/alt/`summary`, SVG labels. Use a colon, comma, parentheses, or a new sentence instead; double-quote a YAML `description` containing a colon.
   - The authority repo keeps moving after publication. Avoid phrasing that a routine repo change falsifies: exact counts of growing things, "the most recent X", predictions of the repo's next step. Hedge ("at last count", "one of the later") or state the target/mechanism instead of the tally; caption screenshots of a living app as dated snapshots.
   - Use primitives from `src/components/blog/README.md` (import at the top) only where the writing calls for them; no per-post styling.
   - Images: put files in the post directory, use `![meaningful alt](./file.png)` (raster) or `<img>` with width/height/alt for SVG; `Figure` for captions/wide.
     Large rasters and sweep/side-by-side comparisons go in `<Figure zoom>` with a direct `<img>` child so readers can open them full-size; never `zoom` around `VizFigure` or islands.
   - Internal links are root-relative (`/other-post/`, `/series/`); the build prefixes the base and fails on broken links.
   - Diagrams: hand-drawn pictorial SVGs in the post directory, wrapped in `VizFigure` (design language and verification in `create-visual` — never a `mermaid` fence, the build doesn't render them); math: `$…$`.
3. **Visual pass — mandatory, no sign-off needed.** Re-read the finished prose and add every visual that earns its place; build each with `create-visual` (its ladder picks the medium — pictorial SVG → SVG chart → HTML/CSS → island; do not default to React). Do this even when the author only asked for text.
   - Candidates, by what the prose is doing:
     | The paragraph…                                                                                                 | Visual                                                                |
     | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
     | walks a data flow, pipeline, or type/unit boundary (A → B → C, "only here does X become Y")                    | pictorial SVG with the boundary marked (rail line, funnel, gates…)    |
     | describes states/modes and what moves between them (first fix, retries, gates, pause/resume)                   | pictorial SVG of the states as stations/scenes with labeled moves     |
     | makes a quantitative claim ("grows with", "~7 digits", "jitters by meters", numbers a reader must reconstruct) | static SVG chart of the real function/values, `VizFigure` with `data` |
     | explains a spatial or geometric idea (mesh vs ray-cast, coordinate frames, layouts)                            | bespoke schematic SVG, no data table                                  |
     | compares two approaches side by side                                                                           | two-panel SVG or `Comparison`                                         |
   - Reject candidates that restate an adjacent screenshot, list, or stat line ("8 files, 1 dep" is a sentence, not a chart).
   - Start from the brief's proposed visuals, then add any the table above surfaces. When the post describes code, check every diagram against the domain brief (or the source) before drawing it — a plausible-looking wrong diagram is worse than none; ask the expert only about a candidate the brief doesn't cover.
   - Placement: after the paragraph it illustrates; never inside a list item (put it after the list). Every visual scales to fit — no `overflow-x-auto` wrapper, no `min-w-*`, no horizontal scrollbar at 360px (redraw narrower/taller instead). Fix overlapping labels before moving on (view at 1280 and 360, both themes).
   - Typical yield for a technical post is 2–4 visuals; zero means the pass was skipped, not that nothing qualified.
4. Fix the frontmatter description placeholder; `title` ≤ 60 chars (it is the post's entire `<title>` — no site-name suffix on articles).
   Hero: unless the author handed you an image, use `create-hero` (draw `hero.svg`, `npm run render-hero -- <slug>`, real alt). Never leave the grey placeholder.
5. `npm run validate && npm run build` — the build tells you exactly what to fix (schema, unknown tag/series, duplicate order, broken link, missing alt, description length).
6. Look at it: `npm run dev` → `http://localhost:4321/blog/<slug>/` (drafts show only in dev), or `node e2e/shots.mjs <outdir> <slug>/` against a preview for 360/1280 × light/dark screenshots.
7. Hand off to `review-post`. Publishing (`draft: false`, dates, push) is `publish-post`.

## Don'ts

- Don't set `draft: false` here. Don't hardcode `/blog/`. Don't add dependencies for one post. Don't invent tags outside the registry.
- Don't pre-announce, count, or congratulate your way into a paragraph (see **Voice**). If a sentence's only job is to introduce the next one, delete it.
