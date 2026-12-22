# Domain brief: video-knowledge, for the "Video Knowledge" series (post 1: the project and its method)

Written 2026-10-16 against `F:\github\video-knowledge` at commit `9c13ce9` (main, clean tree) and the watcher library at `F:\github\retire-sim\watcher` (retire-sim main, `5140678`). Everything below was verified against code and data, not docs; where docs disagree with code it is called out. Nothing here is private. All numbers in section 4 are reproducible with the commands in the appendix.

Public surfaces you may link: site `https://jonborchardt.github.io/video-knowledge/`, repo `https://github.com/jonborchardt/video-knowledge` (PUBLIC per `gh repo view`), the agent briefs `scripts/briefs/extract.md` and `scripts/briefs/sources.md`, the public copy of the watcher contract `.claude/skills/watcher/SKILL.md`, and the README section "How verdicts work". The watcher library's home, `jonborchardt/retire-sim`, is PRIVATE (verified with `gh repo view jonborchardt/retire-sim`: `visibility: PRIVATE`). It lives on retire-sim `main` (merged as PR #8 on 2026-10-15), not only on a side branch, but none of it is linkable. Describe it as "the engine, a small TypeScript library in another repo"; cite the SKILL.md copy and README in video-knowledge for its contract.

Blog-side state (already in `E:\github2\blog`): series `video-knowledge` is registered in `src/config/series.ts` with a hero (`src/assets/series/video-knowledge.png`), and a draft post `src/content/posts/evidence-belongs-to-the-claim/index.mdx` is scaffolded (seriesOrder 1, draft, placeholder description and hero alt). The earlier Finances post `/simulator-watches-retirement-youtube/` (2026-08-16) describes the predecessor pipeline inside retire-sim (the theory-test skill); the watcher library (design doc dated 2026-10-13, private) generalised it. "Grew out of" is the right phrase, and that post is linkable.

---

## 0. The whole project in one table (fresh, 2026-10-16)

"Sources" here is the site's number (`counted` in `src/lib/topics.ts`: sources with at least one assertion, superseded ones excluded). Verdict mix is the claim's `effective` verdict from `report.json`.

| Topic (label) | Sources (videos + posts) | Channels/authors | Claims | Times asserted | Right / Partly / Wrong / Untestable / Unknown | Any study doc | Study decides | Overrides (AI guess overturned) | Held (weaker study, guess stands) | Study docs | Pro-hype wrong / total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ai-coding (AI tools and coding) | 214 (179 + 35) | 166 | 385 | 1,547 | 155 / 188 / 16 / 17 / 9 | 138 | 54 | 10 | 36 | 13 | 8 / 10 |
| get-rich-quick (Get rich quick) | 171 (146 + 25) | 131 | 708 | 1,270 | 290 / 247 / 134 / 27 / 10 | 149 | 59 | 18 | 49 | 17 | 102 / 120 |
| inflation-2026 (Inflation, gas and tariffs 2026) | 68 (68 + 0) | 52 | 252 | 430 | 132 / 61 / 46 / 0 / 13 | 120 | 107 | 21 | 7 | 14 | 24 / 25 |
| software-practices (Software practices) | 93 (46 + 47) | 67 | 413 | 623 | 97 / 259 / 5 / 40 / 12 | 172 | 59 | 17 | 29 | 29 | 0 / 6 |
| **All four** | **546** | | **1,758** | **3,870** | 674 / 755 / 201 / 84 / 44 | 579 | **279** | **66** | 121 | **73** | **134 / 161** |

Claims resting on the AI guess alone (no study document at all): ai-coding 247, get-rich-quick 559, inflation-2026 132, software-practices 241 = 1,179 of 1,758 (67 percent).

---

## 1. The story for post 1, and what is wrong in the idea file

### The strongest story

"I built a fact-checker for YouTube, and the trick that made it work is a data-model decision, not a model." Three ideas carry the post:

1. **Evidence belongs to the claim, not the source.** A video is reduced to a handful of canonical, mechanism-level claims; the same claim from twenty videos is one record with twenty sources behind it; a verdict is recorded once, on the claim, and every source that makes it (including sources added next month) inherits it. This is what lets a corpus grow forever without re-judging anything, and it is what makes source scoring free: a source's score is just an average over verdicts that already exist. (It is also, almost verbatim, the comment at the top of `watcher/src/report.ts`.)
2. **Two tiers of verdict with a hard cap.** Every claim gets an AI guess the moment it is created, but the guess is worth at most 0.5 confidence no matter what the agent typed. A study verdict replaces it only when it is at least as confident (`PRIOR_CAP = 0.5` in `watcher/src/store.ts`). Readers can always tell a measured verdict from a guessed one, and the site's badge styling (a dashed "Leans" label for anything under 0.6) makes that visible.
3. **Agents do the reading; scripts do the bookkeeping.** Parallel Claude Code agents each get a written brief and a ~400k-character slice of transcripts, write one JSON file, and run nothing. The store is never hand-edited; the CLI validates every batch (unknown claim ids, missing confidences, near-duplicate claims) before writing. Duplicate claims created by agents working in parallel are reconciled by a merge file before recording.

### What is surprising and worth emphasising

- **The hype tally is lopsided and topic-dependent.** 134 of the 161 claims tagged "pro-hype" (sweeping: 10x, anyone can, no inflation) are judged wrong overall, but the split is 8/10, 102/120, 24/25 and 0/6. Software practices has six sweeping claims and none is wrong; they are all "partly" or "unknown". That is the honest counterpoint for the post: the tag is about direction, not truth, and in a mature field the hype is mostly over-generalised rather than false.
- **The studies corrected the AI guess in both directions, and the most common correction was "narrower, not wrong".** Of the 66 overrides across the four topics, 30 moved a claim from right to partly, 19 from partly to right, 14 from partly to wrong, 2 from right to wrong, 1 from wrong to partly. In get-rich-quick, 9 of 18 overrides trimmed a skeptic claim the guess had endorsed (for example "Becoming consistently profitable at day trading takes years, so keep a day job meanwhile": AI right 0.8, Brazil day-trader study partly 0.5, because the panel finds no learning at all). The debunkers overreach too; the method caught it.
- **Study coverage is wildly uneven and that is a feature of the evidence, not the method.** Inflation is 42 percent study-decided (107 of 252) because BLS, EIA and NY Fed series settle factual claims cheaply and with 0.9+ confidence. Get-rich-quick is 8 percent (59 of 708) because the pitch claims are about hypothetical individuals and few datasets exist. Two-thirds of all claims still rest on the guess alone; the post should say so plainly.
- **"Partly" is the modal verdict in two of four topics** (ai-coding 49 percent, software-practices 63 percent). The site copy's framing, "a real mechanism whose payoff depends on dose and context", is the right summary of what the evidence usually says about engineering advice.
- **The METR pair is the single most quotable thing in the corpus.** Developers forecast a 24 percent speedup, afterwards estimated 20 percent, and were measured 19 percent slower (right, 0.8, asserted by 21 sources). The slowdown claim itself is the highest-confidence ai-coding verdict (0.85, 16 sources).
- **Time-indexed claims.** The inflation topic forced a new convention: claims about a changing condition carry a bracketed period and the same sentence in another period is a different claim. "Gasoline is cheaper now than it was under the previous administration" exists four times: [2025] right 0.9, [December 2025] right 0.92, [early 2026] right 0.9, [spring 2026] wrong 0.95. The watcher's near-duplicate check rejects these unless the agent sets `force: true`; 19 inflation claims carry a `-2`/`-3`/`-4` slug suffix for that reason. This is a nice, concrete example of "the claim as worded, in one period, against one body of evidence".

### What in the idea file (`blog-ideas/ai-coding-fact-check.md`, 2026-10-15) is stale or wrong now

| Idea file says | Now |
|---|---|
| One topic (ai-coding); "GLP-1 just started with one video" | Four topics. The `glp1` folder was removed in commit `2cccb43` (2026-10-15) and does not exist; a stale comment in `tests/topics.test.ts` still mentions it. Do not mention GLP-1 at all. |
| 221 sources, 33 blog posts, 163 channels, 366 claims, 131 checked, 51 study-decided, 14 studies | 214 sources counted on the site (226 non-superseded records incl. 12 no-caption videos), 35 posts, 166 channels, 385 claims, 138 with a study document, 54 study-decided, 13 study documents cited (the sources folder holds 14 `.txt` but one, the raw METR PDF text `Early_2025_AI_Experienced_OS_Devs_Study-paper.txt`, is never cited). |
| Verdict mix 153/177/16/13/7 | 155 right, 188 partly, 16 wrong, 17 untestable, 9 unknown |
| Lean tags 173 neutral, 76 skeptic, 67 pro, 40 calibrating, 10 pro-hype | 178 / 87 / 69 / 41 / 10 |
| 235 claims with only an AI guess | 247 |
| "8 of 10 pro-hype wrong" | Still 8 of 10 (unchanged). |
| "worthWatching is true on every source" | Fixed: `worthWatching` is now a string label (`new and sound`, `mixed`, `mostly wrong`, `no testable claims`, `unjudged`, `superseded by <id>`), see section 2. Counts per topic in section 4. |
| "the whole repo shipped in one day; all eight commits dated 2026-10-15" | 33 commits over 2026-10-15 and 2026-10-16 (and the watcher library was designed on 10-13 and merged upstream on 10-15). Say "two days" or avoid the commit-count framing. |
| Bottom line "20 to 26 percent in field trials"; "confirm the Microsoft/Accenture and Shan figures" | The 26 percent is in the store (Cui/Demirer field RCTs: Copilot raised weekly completed PRs by 26 percent, SE 10.3, confidence 0.7). The "20" has no recorded verdict behind it (the Google RCT, `2410.12944`, is cited only for a "heavy coders gain more" claim at 0.4). The site's hero and bottom line still say "20 to 26 percent"; the post should say "about a quarter in the largest field trials" or "26 percent" and cite the Microsoft/Accenture RCTs, unless the author wants to cite the Google RCT's ~21 percent from outside the store. |
| "Study coverage is 14 papers" | 73 documents across four topics (13 / 17 / 14 / 29); and they are not all papers: official data releases, regulator complaints and press releases, a vendor engineering post (Airbnb), an internal company study (Anthropic). Say "studies, data releases and reports". |
| "A second pass hands agents the study PDFs" | Agents get the `pdftotext -layout` `.txt` (committed; PDFs are gitignored) and cite line ranges in it; the site links each citation to the GitHub blob with a `#L10-L24` anchor. |
| "Eight parallel agents" | Not a fixed number. Local work dirs show 2 extraction groups for ai-coding (plus a separate batch 5), 3 for get-rich-quick (11 result files), 4 for inflation, 6 for software-practices. `work/` is gitignored, so do not quote these as reproducible. |
| "Hook: eight of the ten 10x-style claims..." and "careful trials find gains of roughly 20 to 26 percent" | Keep the 8/10; fix the range as above. |

Still true and worth keeping from the idea file: the "What held up" list (small verifiable increments 21 sources, fast feedback loops 35, review/understanding as bottleneck, upfront written context 20), the commonly-wrong list for ai-coding (10x, thousands of lines per day, eliminating tech debt, CS degree worthless, one senior equals ten), and the "vibe-coded apps break in production is half-shown" point (partly, 0.6, 16 sources: "the break-down half is mostly unstudied, not shown").

---

## 2. The technical ideas, precisely, with the code that implements them

### 2.1 Sources, fetching, what counts as a source

- A source is a YouTube video with captions (manual or auto, `watcher/src/transcript.ts`), a blog/article fetched as readable text (`watcher/src/article.ts`: `<article>`, else `<main>`, else `<body>` minus nav/header/footer/scripts; id is a slug of host + path, e.g. `htmx-code-is-cheap`; title/channel from `og:title`/`og:site_name`), or pasted text attached with `fetch --text <file> <id> --title ...`. Store record: `videos/<id>.json`, `transcript` kind in `manual|auto|pasted|article|none`.
- Videos without captions get a record with `transcript: "none"` and no assertions; the site counts them separately (`noCaptions`, shown as "N more videos had no captions and are not counted"). ai-coding has 12, software-practices 2, get-rich-quick 1, inflation 0.
- The site decides video vs post in `src/lib/topics.ts` `metaOf`: post if `transcript === 'article'` or (`url` set and id is not an 11-char YouTube id).
- Lists: `<topic>/videos.txt`, `<topic>/blogs.txt`, `#` comment lines mark batches and how they were found ("Batch 2, found 2026-10-14 via web search", "Batch 3 ... to balance the corpus", "Batch 4 ... to reduce bias: measurement researchers, DORA and study critiques, production teams, changed minds"). The idea that the corpus was deliberately balanced (pitches, critics, explainers) is in the About page and the list comments.

### 2.2 Claim extraction and canonical text (brief `scripts/briefs/extract.md`; contract `.claude/skills/watcher/SKILL.md`; rule in `CLAUDE.md`)

- Per source: "the 4 to 12 distinct, testable claims a reader would walk away believing. Not every sentence. Skip ads and sponsor reads." (The SKILL.md says 3 to 10; the repo's brief, which is what the agents actually get, says 4 to 12. The About page says four to twelve.) A source selling something is "judged on its pitch: put the promises it is built on first, and don't let its passing disclaimers fill the list".
- Reuse before create: the agent reads the full catalog (`claims list --topic`) and must "REUSE an existing slug whenever the meaning matches, even if worded differently". `claims find` is a shortcut, "not the judge". `"s":"d"` marks a source that argues against a claim (stance `denies`).
- Canonical text rule (CLAUDE.md, SKILL.md, extract.md, identical): "one line, mechanism-level, no numbers that belong to one source" ("Weight returns after stopping the drug", not "Two-thirds regained within a year of stopping"). No personal data; the store is public.
- Each assertion carries a verbatim quote of at most 25 words. Each source gets a one-line `sum` (shown on the site under Top 5 entries).
- Near-duplicate rejection, `watcher/src/similar.ts` and `store.ts applyBatch`: `similarity = 0.7 * Jaccard(stemmed content tokens) + 0.3 * Jaccard(token bigrams)`; tokens are lowercase words of 3+ chars minus a small stop list, light-stemmed (strip one trailing s); the score is halved when exactly one of the two texts contains a negation word (no/not/never/without/cannot...), parentheticals stripped first. A new claim scoring `>= DUPLICATE_THRESHOLD = 0.6` against any existing claim in the topic is rejected with "near-duplicate of <id>; reuse it or set force: true". The code comment admits it is a word-overlap heuristic ("swap in embeddings when agents start creating duplicate claims this should have matched").
- Claim ids: `slugId` = topic + "/" + the first six content tokens of the text joined by hyphens; collisions get `-2`, `-3`... That is why "The US has no inflation [October 2026]" is `inflation-2026/has-inflation-october-2026` ("no" is dropped as a short word) and why forced period variants read `gasoline-cheaper-now-under-previous-administration-2`.
- Time-indexed claims (inflation topic's local addendum, gitignored, but the convention is visible in the data and on the About page): "Claims about a changing condition carry a bracketed period (`[September 2026]`). Mechanism claims are timeless." 106 of 252 inflation claims carry a period.

### 2.3 Merging duplicates from parallel agents (`scripts/merge-claims.mjs`)

Agents working in parallel each create "new" claims; two agents can invent the same one. Before recording, a merges file maps `"<new claim text as written>": "<existing-slug>"` (turn it into a reuse) or `"=<canonical new text>"` (point it at another agent's new claim, whose batch must be recorded first). The script rewrites the `n`/`n2` entries in place, keeping stance and quote, and drops a second occurrence of the same claim within one source ("A source left with the same claim twice keeps the first"). Locally, the merge files for get-rich-quick, software-practices and inflation hold 190, 183 and 22 entries respectively (gitignored, so cite as "on the order of a couple of hundred" only if at all).

### 2.4 Recording: scripts do the bookkeeping (`scripts/record.mjs`, `scripts/record-sources.mjs`, `watcher/src/store.ts applyBatch`)

- `record.mjs` validates the whole batch file first (unknown slug, new claim without `v`, bad lean tag) so a bad reference stops the run before anything is written. Per source it writes two CLI batches: assertions (creating claims; the CLI prints `created <id>`), then the AI-guess verdicts for the claims that source created (`method: "prior"`). Reused claims get no new verdict: "Evidence belongs to the claim, so a reused claim needs no new verdict." New claims' `l` tags go to `<topic>/lean.json`. `--label` creates the topic on the very first batch; `--from <id>` resumes.
- The CLI (`applyBatch`) rejects: unknown video, unknown claim, verdict on a claim the video does not assert, confidence missing on right/wrong/partly, confidence outside 0..1, `source` missing on a `source` verdict, near-duplicate new claim. It warns when a re-extraction discards verdicts. Whole-store validation runs after every batch (`validateStore`).
- `record-sources.mjs`: study verdicts are recorded once per claim, on the first source (by id order) that makes the claim, because the store schema hangs verdicts on a video's assertion. The report then treats all verdicts on all assertions of a claim as one pool (`claimRows` in `report.ts`). To retract, record the same claim + document again with `unknown`: "the latest per document wins".
- `CLAUDE.md` rule: "Never hand-edit `<topic>/store/`."

### 2.5 The AI guess, the cap, and which verdict decides (`watcher/src/store.ts`, `strongest`, `weight`, `PRIOR_CAP`)

Exact rule, as coded:

```
0. per (method, source document) only the latest record counts (same date: later in the list wins);
1. a judgment (right/wrong/partly) beats unknown/untestable;
2. higher weight, where weight = method === "prior" ? min(confidence ?? 0, 0.5) : (confidence ?? 0);
3. equal weight: stronger method wins, empirical > source > prior;
4. still equal: latest date.
```

Consequences worth stating in the post:

- A prior recorded at 0.7 (the agents often record 0.7 or 0.8) is *stored* at 0.7 but *counts* as 0.5; the report's claim `confidence` is the weighted value, so no AI-decided claim ever shows above 50 percent (and `tests/topics.test.ts` asserts exactly that).
- A study verdict at exactly 0.5 overrides any AI guess (tie goes to the stronger method). This is what "at least as confident" means. Many Airbnb/vibe-review verdicts are recorded at 0.5 and therefore decide.
- A study verdict below 0.5 is kept and shown as context ("AI guess stands; 2 studies as context" on the site).
- `unknown`/`untestable` from a study never erases a judgment: "an inconclusive check doesn't erase a judgment".
- Three methods exist: `prior`, `source`, `empirical`. Only `prior` and `source` are used in this repo; `empirical` is for consumers that run their own test (retire-sim's simulator).

The extraction brief also tells the agent how to guess: judge "AS WORDED, not the kindest reading"; a sweeping scope ("any", "anyone", "always", "replaces most") that base rates contradict makes a claim *wrong*, not partly; self-reported or vendor numbers are "unknown unless independently measured"; "Be calibrated: lean neither skeptical nor promotional".

### 2.6 "effective", "strongest", "confidence", "documents" on a report claim (`watcher/src/report.ts claimRows`)

Each `report.json` claim row has: `asserted`, `denied` (assertions by stance, superseded sources excluded), `tally` (per-assertion effective verdicts), `strongest` (the *method* of the deciding verdict: `prior` or `source` here), `effective` (the deciding verdict), `confidence` (its weight; `null` when there is no verdict, 0 for unknown/untestable), `note` and `source` (of the deciding verdict; `source` is `"<topic>/sources/<file>.txt#L<a>-L<b>"`), `documents` (distinct source files cited by *any* verdict on the claim, deciding or not), `videos`. "Study decided" in this brief means `strongest !== "prior"`; the site's `decidedBy` is the display name of `source`'s file from `site.json` `docs`.

### 2.7 Verdict vocabulary

`right | wrong | partly | untestable | unknown` (`VERDICTS` in `store.ts`). Briefs: `partly` = right mechanism, wrong dose/scope, or supported only in a narrower setting ("A narrow study limits a general claim; it doesn't refute it. But a base rate that contradicts the claim's promise does"); `untestable` = framing, taste, motivation; `unknown` = testable but the evidence cannot settle it yet, including predictions (the About page: "Predictions stay unknown until the data arrive"). Confidence is required for right/wrong/partly and null otherwise. Sources brief calibration guide: "An RCT on the exact question: 0.7 to 0.85. A company self-report, case study or count-the-mentions review: 0.2 to 0.5."

Site labels (`src/lib/verdict-label.ts`): adverb by confidence band, >= 0.9 "Almost certainly", 0.75 to 0.89 "Very likely", 0.6 to 0.74 "Probably", below 0.6 "Leans" (with a dashed border, "so a guess never looks settled"); words right / wrong / partly right; `Untestable` and `Unknown` plain; `Unjudged` when no verdict. The About page has the full 4x3 table.

### 2.8 Lean tags and {hypeWrong}/{hypeTotal}

- Tag set validated in `scripts/record.mjs`: `pro | pro-hype | calibrating | skeptic | neutral`. Defined in `extract.md` as "which way the claim cuts on the topic's central question IF TRUE (direction, not truth)": `pro` = a concrete benefit/capability; `pro-hype` = a favourable claim in sweeping terms (10x, replaces most, does everything); `calibrating` = benefit real but smaller or mismeasured; `skeptic` = harm, risk, cost or a real limit; `neutral` = practice advice, comparisons, framing. The inflation topic redefined the axis relative to the administration's account (pro-hype = "no inflation", "tariffs cause wealth", "booming").
- Only the agent that *creates* a claim tags it; `lean.json` maps claim id to tag and is written only when a new claim is recorded.
- `src/lib/topics.ts` lines 351 to 355: `hype = claims.filter(c => lean[c.id] === 'pro-hype')`; `{hypeTotal}` = `hype.length`; `{hypeWrong}` = `hype.filter(c => c.verdict === 'wrong').length`; substituted into `site.json` `recap.bottomLine`. Lean tags are used for nothing else on the site (the corpus-lean section was removed in commit `98abb93`).

### 2.9 Source score and novelty (exact, `watcher/src/report.ts`)

- Per assertion, signed value = `{right: 1, partly: 0.5, wrong: -1}[claim's effective verdict]`, negated when the source `denies`; unknown/untestable/unjudged contribute nothing and are left out of the mean.
- `score` = mean of signed values over the source's assertions (null if none). `scaled = rating ?? scaleScore(score)` with `scaleScore(m) = m <= -0.25 ? -1 : m < 0.25 ? 0 : m < 0.75 ? 1 : 2`. Site labels: -1 mostly wrong, 0 mixed, 1 mostly right, 2 right. `rating` is a consumer's own tested verdict that overrides the score when present; nothing in this repo sets one (0 rated sources in every store).
- `novelty` = sum over the source's assertions of `credit * confidence / n`, where credit = `max(0, signed value)` from the claim's effective verdict (so right = 1, partly = 0.5, denying a wrong claim = 1, else 0), confidence = the claim's weighted confidence (1 if absent), n = number of non-superseded sources taking the same stance on that claim (`asserted` or `denied`). "Order-free: rewards sound claims, and correct refutations, few others make; a sum so one lucky claim can't outrank many. 1 is about one unique, certain, correct point."
- Worked example (verified to the reported value 1.83): the top ai-coding source, Joel Becker's Stanford talk, makes 11 claims; the METR slowdown claim (right, 0.85, 16 asserters) earns `1 * 0.85 / 16 = 0.053`, "developers overestimate" (right, 0.8, 21 asserters) earns 0.038, and "Randomized AI-uplift studies are becoming unreliable because developers who expect the most benefit refuse to work without AI" (right, 0.8, only this source) earns `0.8 / 1 = 0.80`, almost half its total. Score: mean of 9 rights and 2 partlys = 0.864, scaled 2.
- Site ordering (`src/lib/topics.ts`): sources sorted by `scaled` desc then novelty desc; Top 5 = first five with a non-null score; "Next" = ranks 6 to 10. Within a source, claims are listed "novel first, rarest first", where the site's own `novel` chip means verdict right and `share <= 3` (`NOVEL_SHARE`).
- `redundancy` = share of a source's claims also asserted by some *watched* source; `thinEvidence` = share of its claims with no source/empirical verdict anywhere. `channels`: mean of non-null scaled per channel; `harmful` = count of scaled -1 videos; the `next` command flags channels with 2+ harmful videos as "skip suggested".

### 2.10 worthWatching (and the "always true" problem)

`report.ts videoRow`, first match wins: superseded -> `"superseded by <id>"`; no assertions or no testable claims -> `"no testable claims"`; scaled -1 -> `"mostly wrong"`; redundancy >= 0.75 -> `"already covered by <ids>"`; scaled >= 1 and novelty >= 1 -> `"new and sound"`; score null -> `"unjudged"`; else `"mixed"`. The idea file's "always true" note is obsolete: the field is a label now. Two caveats: "already covered by" can never fire today because nothing sets `watched` (0 watched sources in all four stores), and the site shows the label only in the Verdict column of the Videos & posts table, hidden below the `sm` breakpoint. Counts per topic are in section 4.

### 2.11 Supersede / changed minds

`watcher supersede <old-id> <new-id>` sets `supersededBy` on the old source (CLI validates that the new id exists; `--off` clears it). In `report.ts`: the old source's stances are excluded from `asserted`/`denied`/`tally`/`videos`, from channel rollups and from the recap; its row gets `score`/`scaled` null, novelty 0 and worthWatching "superseded by <id>"; but every verdict recorded on it still counts for the claim ("A superseded source's stance no longer counts, but evidence recorded on it does"). The rule for using it (SKILL.md step 6): a later source shows the speaker reversing an earlier position ("they say so, or now assert the opposite; not mere refinement"). Only ai-coding uses it: two antirez sources (a 2025 "stay in the loop, move code by hand" newsletter and a podcast) superseded by his 2026 "Control the ideas, not the code". `ai-coding/changed-minds.json` holds 30 notes from the pass over 17 speakers; verdicts were `changed` (2), `evolved` or `same`; nothing reads the file. The site shows a "Changed minds" tab only when a topic has a superseded source.

### 2.12 What `report.json` contains

Top level `{ topics, videos, channels, recap }` (written by `scripts/report.mjs` = `watcher report --json --store <topic>/store`, one file per topic, committed; CI never runs the watcher). `topics[0]`: `id`, `label`, `known`, `videos` (count), `claims` (rows as in 2.6), `commonlyWrong` (effective wrong, by asserted desc), `surprises` (strongest prior vs strongest non-prior, both judgments, differing; `overrides` true when the evidence decides), `contested` (asserted > 0 and denied > 0), `thinEvidence` (no source/empirical verdict). `videos[]`: id, title, channel, topic, watched, score, scaled, rating, assertions, testable, novelty, redundancy, thinEvidence, worthWatching, right[], wrong[], lastJudged, supersededBy. `channels[]`: channel, videos, mean, harmful, right[], wrong[]. `recap`: unwatched sources with claims no watched source asserts (unused by the site).

Note the report does not carry quotes, summaries or per-source verdict lists; the site reads those from `store/videos/*.json` directly (`src/lib/topics.ts loadTopic`), and the display names of documents from `site.json` `docs`.

### 2.13 What the site renders (`src/pages/[topic]/index.astro`, components in `src/components/`)

- Home: one card per topic with a line-art glyph, "N sources, N claims, N studies" and the first sentence of the bottom line; a dashed "More topics: coming soon" card.
- Topic page header: eyebrow (topic id), hand-written hero title and lede from `site.json` (fallbacks generated), six tiles (sources checked with videos/posts split; channels and authors with repeat appearances; hours of video "so you need not" with median minutes; distinct claims with times asserted; studies and reports "decide N claims"; AI guesses overturned), a five-colour verdict bar with counts, and three "nugget" cards that deep-link into tabs: Most-repeated wrong claim (asserted count), Study overturned the AI guess (prior -> evidence), Most contested (asserted vs denied).
- Tabs (hash-routed, keyboard-navigable; sections simply stack without JS): Recap, Top 5, Changed minds (only if superseded sources exist), Wrong (N), Contested (N), All claims (N), Videos & posts (N), What the studies changed (only if surprises exist).
- Recap: "Studies decide N claims; the rest use an AI guess, which counts for at most 50% confidence", the bottom line with `{hypeWrong}`/`{hypeTotal}` filled in and the note "the verdicts below update automatically as evidence is added; the bottom line is a hand-written summary", then hand-picked claim groups with a verdict badge and "decided by <study>" or "AI guess (N weaker studies as context)".
- Top 5: ranked by score then novelty; each entry expands (`SourceDetails.astro`) to its claims with chips Novel / Right / Wrong / Partly / Untestable / All, each claim with its quote and "only this source" or "1 of N sources". The chip filter is CSS-only (`:has(:checked)` rules), no script.
- Claim cards (`ClaimCard.astro`): text, badge, the deciding note, a stat line "asserted N, denied N, decided by study: X (+1 more) | AI guess stands; 2 studies as context | AI guess only"; expands to chips Asserts / Denies / Verdicts; asserting and denying sources with quotes; every verdict ever recorded (AI guess and each study) with a "lines 1064-1074" link to the committed `.txt` on GitHub. Clicking a stat-line number opens the card on that chip (small script).
- All claims: a search box and verdict filter buttons (`all`, `right`, `partly`, `wrong`, `untestable`, `unknown` with counts), live "Showing N of M claims" status; the only real client logic on the page besides the tab bar.
- Videos & posts: table with Score (+2/+1/0/-1), Source (expandable), Novelty, Verdict label; superseded rows greyed and marked.
- What the studies changed: "Verdict changed by a study (N)" with AI guess badge vs study badge and the study's note, biggest move first; a collapsed "N more where a study disagreed but was less confident, so the AI guess stands".
- About page: the five-step method (Collect, Extract, Guess, Check, Score), the label table, source scoring in prose, "What it does not do" (no people or politics, no forced verdicts, an AI guess is not evidence).
- Build-time only; Astro + Tailwind; the client scripts are the tab bar, claim search/filter, the stat-line click, the theme toggle and a back-to-top button (README and CLAUDE.md say "only the tab bar and the claim search", which is slightly stale but the spirit, no framework and no hydration, holds).

---

## 3. Terminology and caveats

- **AI guess** (`method: "prior"`): the extracting agent's judgment from general knowledge at the moment the claim is created, with a one-line reason. It is recorded with whatever confidence the agent gave but counts for at most 0.5. It is not evidence (About page: "It does not treat an AI guess as evidence"), it is a starting point that a study can overturn, and the briefs ask for calibration rather than skepticism. Two-thirds of all claims have nothing else.
- **Study verdict** (`method: "source"`): recorded only "where a passage really bears on the claim as stated", with a line-range citation into the committed `.txt`; confidence is "how strongly THIS source settles the claim, given design, sample and caveats", not the publisher's reputation.
- **"Study" is broad.** Peer-reviewed RCTs and field studies, but also BLS/EIA/BEA releases and series, FOMC statements, NY Fed staff reports and blog posts, FTC complaints and press releases, an AARP survey, a DORA report, an Airbnb engineering post, an Anthropic internal study, a Springer open-access book. The site calls them "studies and reports"; the post should too.
- **Coverage limits.** A document is read against every claim, but most claims get nothing from most documents; absence of a study verdict means "unchecked", not "unsupported". Software-practices' `sources/README.md` lists twelve papers that could not be obtained (paywalled), which is a fair illustration of the limit.
- **Judged as worded.** A claim that is true for a narrow group but phrased for everyone is "wrong"; the period in brackets is part of the claim.
- **Contested** = some sources assert, others deny; the verdict still comes from the evidence, not the vote. The counts (asserted/denied) are shown, never used to decide.
- **Source** = one video, post or pasted text. **Channel** = YouTube channel or site name (`og:site_name`), so "channels and authors".
- **Counted vs recorded.** The site counts sources with at least one assertion and not superseded; the store also holds no-caption videos and superseded sources.
- **Cached vs committed** (`.gitignore`): committed are `store/topics.json`, `store/videos/*.json`, `report.json`, `lean.json`, `site.json`, `glyph.svg`, `sources/*.txt`, `videos.txt`/`blogs.txt`, `changed-minds.json`; gitignored are `store/transcripts/` (the transcript cache; a fresh clone must re-`fetch`), `sources/*.pdf`, `work/` (agent batches, group files, merges, per-source CLI batches), `dist/`, `docs/`, `.superpowers`. CI (`.github/workflows/pages.yml`) runs `npm ci && npm run validate` and deploys `dist/`; it never needs the watcher checkout.
- **Dates.** All verdicts in ai-coding are dated 2026-10-14/15, the other three topics 2026-10-15/16; the stores were built in two days. Claim text is frozen at creation; verdicts can be re-recorded (latest per document wins).

---

## 4. Fresh numbers per topic (computed 2026-10-16; commands in the appendix)

Two scripts: `nums.cjs` is the idea file's snippet adapted per topic (report-level; "sources" = non-superseded records including no-caption videos, "blogs" = ids longer than 11 chars, "channels" = `report.channels.length`); `site.ts` goes through `src/lib/topics.ts loadTopic` and gives the numbers the site shows. Where they differ, use the site's.

### 4.1 ai-coding ("AI tools and coding")

- Report-level (idea snippet): sources 226 (228 records, 2 superseded), blogs 35, channels 167, claims 385.
- Site: 214 sources checked (179 videos, 35 posts), 166 channels and authors, 97.8 hours of video, median 21 min, 12 no-caption videos not counted, 1,547 times asserted.
- Effective verdicts: right 155, partly 188, wrong 16, untestable 17, unknown 9.
- Claims with any study document: 138. Study decided (`strongest !== "prior"`): 54. AI-guess-only: 247.
- Pro-hype: 10, wrong 8. Lean mix: neutral 178, skeptic 87, pro 69, calibrating 41, pro-hype 10.
- Study documents cited: 13 (13 named in `site.json` docs).
- Surprises 46: 10 overrides (1 partly->wrong, 4 right->partly, 5 partly->right), 36 held. Contested 39. Commonly wrong 16. Superseded 2.
- worthWatching: mixed 179, new and sound 34, no testable claims 12, superseded 2, unjudged 1. Scaled: +2 119, +1 86, 0 8, -1 0, null 13.
- Commonly wrong (text, asserted/denied, deciding method and confidence): "AI coding tools amplify experienced engineers far more than novices" (9/2, source 0.6); "Frontier model improvements have become incremental rather than exponential" (5/2, prior); "IDE-based AI assistants like Cursor are obsolete compared with command-line coding agents" (3/1, prior); "Engineers who adopt agentic coding are about ten times as productive as peers who don't" (2/5, prior); "Experienced engineers using coding agents can produce many thousands of lines of production code per day" (2/0, prior); "AI app generation on a governed low-code platform yields secure, compliant applications by default" (1/0); "Coding agents working in the background will eliminate technical debt" (1/0, source 0.55); "A computer science degree has lost most of its career value because of AI" (1/0); "Context engineering delivers order-of-magnitude (10x or more) productivity gains" (1/0); "Continuous automated security testing (CTEM) is the only practical way to secure fast AI-generated code" (1/0); "Enterprise-grade applications can go from idea to production in under an hour with AI generation" (1/0); "AI lets developers ship in hours features that used to take a multi-week sprint" (1/0); "AI models will do most or all of a software engineer's end-to-end work within about a year" (1/3); "Much developer use of agentic AI tools is driven by fear of becoming obsolete rather than by the tools' usefulness" (1/0, source 0.4); "One senior engineer with AI can now do the work of about ten engineers" (1/0); "Manually feeding code to a frontier chat model gives better results than using coding agents or agentic editors" (0/0, both sources superseded).
- Striking study-backed findings:
  - "AI tools slowed experienced open-source developers working on their own familiar codebases (METR 2025 RCT)": right 0.85, 16 sources. "16 experienced developers, 246 tasks in their own mature repos; allowing early-2025 AI tools increased completion time by 19%."
  - "Developers overestimate how much AI tools speed them up": right 0.8, 21 sources. "Developers forecast a 24% speedup and afterward estimated 20%, but were actually slowed 19%. Experts also overestimated, predicting 38-39% faster."
  - "AI coding tools amplify experienced engineers far more than novices": AI guess partly 0.45, METR wrong 0.6 (override), 9 assert, 2 deny, 7 documents touch it.
  - "In real enterprise codebases AI yields modest average productivity gains, far below headline claims": right 0.7, 9 sources, Microsoft/Accenture field RCTs: "4,867 developers... Copilot raised weekly completed PRs by 26% (SE 10.3%), substantially smaller than the lab's 56% speedup".
  - "Randomized AI-uplift studies are becoming unreliable because developers who expect the most benefit refuse to work without AI": right 0.8, 1 source (METR 2026 update): "30-50% withheld tasks they didn't want to do without AI. METR calls its estimate a likely lower bound".
- Top 5 (score, novelty): 1. Stanford Digital Economy Lab, "Joel Becker: Reconciling Impressive AI Benchmark Performance, Limited Developer Productivity Impacts" (2, 1.83); 2. Y Combinator, "Andrej Karpathy: Software Is Changing (Again)" (2, 1.47); 3. martinfowler.com post "How far can we push AI autonomy in code generation?" (2, 1.46); 4. AI Engineer, "AI Engineering at Jane Street - John Crepezzi" (2, 1.44); 5. Daniel Stenberg, "Open Source security in spite of AI" (2, 1.42). Bottom (score 0, lowest novelty): GitHub "How the GitHub Copilot coding agent works" (0, 0.05); NT Productions "AI Coding and Technical Debt" (0, 0.05); CAPITALMODE "Anthropic CEO: We Might Be 6 To 12 Months Away..." (0, 0.06). No ai-coding source scores -1.

### 4.2 get-rich-quick ("Get rich quick")

- Report-level: sources 172, blogs 24, channels 131, claims 708.
- Site: 171 sources (146 videos, 25 posts), 131 channels, 54.3 hours, median 16 min, 1 no-caption, 1,270 times asserted.
- Effective: right 290, partly 247, wrong 134, untestable 27, unknown 10.
- Any study doc 149. Study decided 59. AI-only 559.
- Pro-hype 120, wrong 102. Lean: skeptic 270, neutral 156, pro 121, pro-hype 120, calibrating 41.
- Study documents 17 (19 named in `site.json` docs; two press releases are not cited by any verdict).
- Surprises 67: 18 overrides (5 partly->wrong, 1 wrong->partly, 3 partly->right, 9 right->partly), 49 held. Contested 32. Commonly wrong 134.
- worthWatching: new and sound 79, mixed 69, mostly wrong 23, no testable claims 1. Scaled: +2 66, +1 47, 0 35, -1 23, null 1.
- Commonly wrong, top of the list by asserters: "Technical patterns such as Fibonacci retracements and fair value gaps predict where price will react" (8/0, prior); "Beginners with no experience can make real money with AI side hustles because the tools do the hard part" (6/0, source 0.35, FTC v. Automators); "Using bank debt to buy cash-flowing rental property is how ordinary people become rich" (6/0); "A digital product built once earns passive income for years while you sleep" (5/0); "Funded-trader (prop firm) accounts let beginners trade size without their own capital" (5/0); "An experienced day trader can multiply a small account many times over within a month by trading momentum stocks" (4/0, source 0.5, Chague); "Identifying crypto narratives early... is how investors capture outsized returns" (4/0); "Network marketing success is a learnable skill rather than luck" (4/0, source 0.4, Taylor); "Once a trader has a consistently profitable setup, profits scale by simply increasing position size" (4/0); "TikTok Shop affiliate videos can earn beginners a full-time income" (4/0); "Trading a funded prop-firm account can replace a full-time income" (4/0); "Uploading self-published books to Amazon produces ongoing royalties with little further work" (4/0). The full list is 134 long (the `commonlyWrong` array in `get-rich-quick/report.json`).
- Striking study-backed findings:
  - "Most retail day traders lose money": right 0.7, 16 sources, Taiwan day-trader study (Barber et al.): "day traders lose 7 bps a day before costs and 23.9 bps after, reliably negative in every year but 1992".
  - "Day traders do not improve with experience; the longer they trade, the less likely they are profitable": right 0.7, Brazil study (Chague et al.): "Share of profitable day traders falls monotonically with days traded (29.8% to 3.0%)... no learning".
  - "Most MLM participants earn little or nothing and a substantial share lose money": right 0.65, AARP 2018: "47% reported losing money, 27% broke even and only 25% made any profit".
  - "MLM income disclosures count only active distributors, overstating the share of all participants who earn anything": right 0.75, FTC 2024: "Of 70 disclosures only 11 clearly include all participants".
  - "Legal online sports betting reduces household savings and investment, especially in financially constrained households": right 0.75, NBER: "$1 of betting cuts investment by $0.99 on average and $3.07 for low-savings households".
  - Calibration example: "Most new businesses, including online stores, fail within a few years": AI right 0.8 -> BLS survival table partly 0.6 ("50.2% survived five years... 'most fail within a few years' overstates it").
- Top 5: 1. Folding Ideas, "Line Goes Up - The Problem With NFTs" (2, 4.25); 2. Mr. Money Mustache post "The Shockingly Simple Math Behind Early Retirement" (2, 3.59); 3. LastWeekTonight, "Multilevel Marketing" (2, 3.42); 4. LastWeekTonight, "Prediction Markets" (2, 3.35); 5. Spencer Cornelia, "These Gurus Taught Me Mortgage Fraud" (2, 3.30). Bottom: A Girl That Trades "$31 to $25,000 in 3 days (How I Passed My Funded Challenge FAST)" (-1, 0.03); Brad Goh "ULTIMATE Guide to Pass Prop Firm Challenge" (-1, 0.08); Craig Percoco "How To Start Day Trading As A Beginner In 2025" (-1, 0.10); Altcoin Daily "Top 8 Crypto Coins To Go ALL IN October 2026" (-1, 0.10).

### 4.3 inflation-2026 ("Inflation, gas and tariffs 2026")

- Report-level: sources 68, blogs 0, channels 52, claims 252.
- Site: 68 sources (all videos), 52 channels, 14.1 hours, median 8 min, 0 no-caption, 430 times asserted.
- Effective: right 132, partly 61, wrong 46, untestable 0, unknown 13.
- Any study doc 120. Study decided 107 (42 percent, by far the highest). AI-only 132.
- Pro-hype 25, wrong 24. Lean: skeptic 82, pro 68, neutral 44, calibrating 33, pro-hype 25.
- Study documents 14 (BLS x4, BEA, FOMC, EIA x4, NY Fed x4).
- Surprises 28: 21 overrides (2 right->wrong, 4 partly->wrong, 13 right->partly, 2 partly->right), 7 held. Contested 12. Commonly wrong 46. 106 claims carry a period bracket; 19 are forced slug variants.
- worthWatching: new and sound 48, mixed 13, mostly wrong 7. Scaled: +2 42, +1 14, 0 5, -1 7.
- Commonly wrong, top: "Tariffs do not raise consumer prices" (7 assert / 6 deny, source 0.85); "Foreign exporters absorb most of the cost of US import tariffs" (4/6, source 0.85); "Tariffs make the country that imposes them wealthier" (4/1, prior 0.45); "US diesel prices reached record highs during the Iran conflict [spring 2026]" (2/0, source 0.92); "Inflation was at a multi-decade high when the current administration took office [January 2025]" (2/0, source 0.9); "There has been no inflation under the current administration [2025]" (2/0, source 0.95); "Recent economic growth has raised the purchasing power of typical workers" (2/0, source 0.8); "The US has no inflation [October 2026]" (1/2, 0.95); "Consumer prices overall are falling under the current administration [late 2025]" (1/0, 0.95); "Gasoline is cheaper now than it was under the previous administration [spring 2026]" (0/2, 0.95); "A falling inflation rate means consumer prices are falling" (0/4, 0.9).
- Striking study-backed findings:
  - "Tariffs do not raise consumer prices": wrong 0.85, NY Fed staff report: "about 26 percent of a tariff increase passes through to consumer goods prices within a year, 64 percent directly via imported goods and 36 percent via domestically produced goods".
  - "Foreign exporters absorb most of the cost of US import tariffs": wrong 0.85, NY Fed blog Feb 2026: "Foreign exporters bore only 6 to 14 percent of the 2025 tariff incidence... U.S. importers bearing 86 to 94 percent".
  - "Real wages have fallen as inflation outpaced pay growth [2026]": right 0.95, 9 sources, BLS Real Earnings: "Real average hourly earnings decreased 0.7% from September 2025 to September 2026".
  - The gasoline quartet (2.2 above): right in [2025], [December 2025], [early 2026]; wrong in [spring 2026] ("17.7% above the Biden-period mean of 3.461... cheaper only than the 2022 peak").
  - "Gasoline prices will return to their pre-war level when the Iran conflict ends": unknown, 6 sources; "A prediction... the data cannot yet judge."
- Top 5: 1. CNN, "Did the economy break Trump? Enten unpacks the numbers" (2, 4.41); 2. Platypus Economics with Justin Wolfers, "Why Haven't Trump's Tariffs Crashed the Economy?" (2, 3.67); 3. Patrick Boyle, "Energy Markets are on the Verge of a Disaster!" (2, 2.97); 4. The Budget Lab, "Distributional Effects of Tariffs" (2, 2.94); 5. The Wall Street Journal, "Why Economists Hate Trump's Tariff Plan" (2, 2.74). Bottom: Right Side Broadcasting Network, "President Trump Holds Press Gaggle Before Flight to Kalispell, Montana Rally - 10/14/26" (-1, 0.00); 13WHAM, "Trump says 'we don't have inflation' as prices continue to rise" (-1, 0.26); PBS NewsHour, "Trump says tariffs could replace income tax" (-1, 0.38); Forbes Breaking News, "'Tariffs Don't Cause Inflation'" (-1, 0.45). (Note: a news clip that carries the claim scores on the claim it carries; the About page's "it does not judge people or politics" line is the right framing if the post names these.)

### 4.4 software-practices ("Software practices")

- Report-level: sources 96, blogs 47, channels 70, claims 413.
- Site: 93 sources (46 videos, 47 posts), 67 channels and authors, 21.3 hours, median 24 min, 2 no-caption, 623 times asserted.
- Effective: right 97, partly 259 (63 percent), wrong 5, untestable 40, unknown 12.
- Any study doc 172. Study decided 59. AI-only 241.
- Pro-hype 6, wrong 0 (5 partly, 1 unknown). Lean: neutral 134, pro 133, skeptic 97, calibrating 43, pro-hype 6.
- Study documents 29 (all open-access; `sources/README.md` annotates each and lists 12 that could not be obtained).
- Surprises 46: 17 overrides (4 partly->wrong, 9 partly->right, 4 right->partly), 29 held. Contested 1. Commonly wrong 5.
- worthWatching: new and sound 49, mixed 44, no testable claims 3. Scaled: +2 19, +1 71, 0 3, null 3.
- Commonly wrong (all five, each asserted once, all study-decided): "Estimation is a learnable skill: recording estimates and comparing them to outcomes calibrates future estimates" (source 0.5, Halkjelsvik & Jorgensen); "Pairing's value cannot be proven scientifically because development output is too hard to measure, so teams must try it themselves" (0.35); "Per-change pull request gates break down under continuous delivery with many deployments a day" (0.4, Sadowski: Google puts ~20,000 changes a day through per-change review); "Relative-size estimation is more accurate than time estimates for complex or uncertain work" (0.5); "Time spent estimating is wasted and better spent building" (0.4).
- Striking study-backed findings:
  - "Large-scale repository studies claiming some languages produce fewer bugs did not survive replication": right 0.75, Berger et al. 2019: "only 4 of the 11 claimed language-defect associations survive and even those have exceedingly small effect sizes".
  - "Test-driven development produces no better quality or productivity than other disciplined testing approaches": right 0.6, Fucci et al. 2016 (override from partly): "no difference between TDD and incremental test-last in tests written (p=1.00), external quality (p=.82) or productivity (p=.82)".
  - "Line coverage shows code was executed, not that the tests check its behaviour": right 0.7, Inozemtseva & Holmes 2014 (31,000 generated suites).
  - "Moving to open-plan offices reduces face-to-face interaction and shifts communication to email and messaging": right 0.65, Bernstein & Turban 2018: "face-to-face time fell 72%... emails sent rose 56%".
  - "Organisational structure metrics predict defect-prone components better than code metrics": right 0.6, Nagappan et al. 2008 (86.2% precision / 84.0% recall on 3,404 Vista binaries).
  - "Some programmers are vastly more productive than their typical peers": partly 0.55, Prechelt 1999: "the slowest-to-fastest-quarter ratio is rarely above 4 and the Grant/Sackman 28:1 figure (really 14:1) looks like an outlier".
- Top 5: 1. Hillel Wayne post "What We Know We Don't Know" (2, 3.00); 2. GitHub, "cmuratori-discussion/cleancodeqa.md" (the Muratori/Uncle Bob exchange) (2, 2.78); 3. code.talks 2023, "Our journey from Gitflow to Trunk Based Development" (2, 2.65); 4. NDC, "Mutation Testing in Python with Cosmic Ray - Austin Bingham" (2, 2.38); 5. GDC, "Physiological Effects of Crunch: A Look at the Science" (2, 2.29). Bottom (no -1 in this topic): jacobian.org "Software Estimation Is Hard. Do It Anyway." (0, 0.33); dhh.dk "TDD is dead. Long live testing." (0, 0.33); Lead Prompt Podcast "Why Story Points Are a Complete Waste of Time" (0, 1.26).

---

## 5. Claims the post will make, with the evidence to attach

| Claim in the post | Evidence (quote, source in the repo) |
|---|---|
| The deciding rule is "a prior counts at most 0.5; a study overrides when at least as confident; ties go to the stronger method" | `watcher/src/store.ts`: `export const PRIOR_CAP = 0.5; export const weight = (v) => (v.method === "prior" ? Math.min(v.confidence ?? 0, PRIOR_CAP) : (v.confidence ?? 0));` and the comment "evidence overrides a prior only when it is at least as sure, so a weak source adds context instead of overturning a judgment". Public restatement: README "How verdicts work"; SKILL.md "Among a claim's verdicts the one with the highest confidence wins (a prior counts at most 0.5); ties go to the stronger method, and an unknown/untestable never beats a real judgment." |
| Evidence belongs to the claim; adding a source never needs re-judging | README: "Evidence belongs to the claim: a verdict counts for every source that makes the claim, including ones added later. Adding a source never needs re-judging old claims." Code: `report.ts` header comment and `const ev = (a) => all.get(a.claim)`. Live example: "Developers overestimate how much AI tools speed them up" has 21 asserting sources; its verdicts (prior right 0.7; METR 2025 right 0.8; Peng Copilot RCT wrong 0.45; METR 2026 partly 0.35; Anthropic unknown) sit on a handful of assertions, and all 21 inherit the 0.8 "right". |
| Agents write one JSON file and run nothing | `scripts/briefs/extract.md`: "The agent writes one JSON file and runs nothing else." Same line in `sources.md`. |
| The store is never hand-edited; the CLI validates | `CLAUDE.md`: "Never hand-edit `<topic>/store/`"; `applyBatch` error strings, e.g. "is near-duplicate of <id> (0.63); reuse it or set force: true", "confidence is required for verdict right". |
| Duplicates from parallel agents are merged before recording | `scripts/merge-claims.mjs` header comment; README step 4. |
| METR: forecast +24, felt +20, measured -19 | `ai-coding/report.json`, claim `developers-overestimate-how-much-tools-speed`, note quoted in 4.1; citation `ai-coding/sources/2507.09089v2.txt#L17-L24`. |
| 8 of 10 "10x-style" claims wrong (ai-coding); 102 of 120 (get-rich-quick); 24 of 25 (inflation); 0 of 6 (software practices) | `lean.json` x `report.json` per topic; rendered in each `site.json` bottom line via `{hypeWrong}`/`{hypeTotal}`. |
| Studies corrected the guess both ways; most common move was right -> partly | Tally over `loadTopic(n).changed` (appendix `moves.ts`): all topics `{"partly->wrong":14,"right->partly":30,"partly->right":19,"wrong->partly":1,"right->wrong":2}`. |
| Inflation is the most study-decided topic | 107 of 252 claims have `strongest: "source"` (site tile "14 studies and reports decide 107 claims"). |
| Most claims still rest on the guess | 1,179 of 1,758 claims have an empty `documents` array. |
| The site is static; every verdict links to its lines | `ClaimCard.astro`: `citeHref = (cite) => \`${site.repo}/blob/main/${cite}\`` with "lines 1064-1074" text; About: "every study verdict [links] to the lines it rests on, so you can check the checking". |
| Changed minds: a superseded source stays listed but stops counting; its evidence still counts | `report.ts`: "A superseded source's stance no longer counts, but evidence recorded on it does." Site Changed minds tab copy says the same. The two antirez sources. |
| Time-indexed claims | The four `gasoline-cheaper-now-under-previous-administration*` claims with their verdicts (4.3); About page: "Claims whose truth changes over time carry a period in brackets, and the same claim in another period is a different claim." |
| Source score and novelty formulas | `report.ts` header comment lines 13 to 21 (quoted in 2.9); the Joel Becker worked example sums to the reported 1.83. |

---

## 6. Proposed visuals (3 to 5 for post 1)

### V1 (conceptual): The pipeline, agents vs scripts

Two swim lanes, "Agents read and judge" (top) and "Scripts keep the store valid" (bottom), left to right in time. Nodes and exact labels:

1. `videos.txt` / `blogs.txt` (script lane) -> `watcher fetch` -> `store/transcripts/` (label: "cache, gitignored") and `store/videos/<id>.json` (label: "record"). Side note: "no captions: recorded, not counted".
2. `watcher next --json` -> `work/grp1.txt ... grpN.txt` (label: "about 400k characters each"). Caveat label: "N varies by topic".
3. Agent lane: N boxes "agent + extract.md" each reading "claims.txt (the whole catalog)" and its group -> `hN.json` ("4 to 12 claims per source, quote, AI guess, lean tag").
4. `merge-claims` with `merges.json` (label: "two agents invented the same claim: point one at the other") -> `record` (label: "rejects unknown ids, missing confidence, near-duplicates; writes assertions then AI guesses; lean.json").
5. `sources/*.pdf` -> `pdftotext` -> `sources/*.txt` (label: "committed; PDFs are not") -> agent lane: "agent + sources.md + a few documents + the claims list" -> `sv_G.json` ("verdict only where a passage bears on the claim; cite #L10-L24") -> `record-sources` ("one verdict per claim per document; latest wins").
6. `supersede old new` (small, optional, label "changed minds").
7. `report` -> `report.json` (committed) + `site.json` (hand-written hero, bottom line, groups, doc names) -> `astro build` -> site. Label on the whole right end: "CI never runs the watcher; it builds from report.json and store/".

Ordering rule to show: "new claims against all documents, new documents against all claims" when adding later (README step 5).

### V2 (conceptual): Evidence belongs to the claim

Left: 21 small source cards (icons: 16 video, 5 post; real counts for "Developers overestimate how much AI tools speed them up": 21 assert, 0 deny; or use the 16/0 METR slowdown claim). Arrows converge on one claim card in the centre: text, badge "VERY LIKELY RIGHT", stat line "asserted 21, denied 0, decided by study: METR 2025 RCT (+3 more)". Right: a stack of verdict rows attached to the claim, not to any source, in the order the site sorts them (confidence desc):

- METR 2025 RCT: right, 0.80 (label "decides")
- AI guess: right, recorded 0.70, counts 0.50 (label "capped")
- Copilot RCT (Peng): wrong, 0.45 (label "context")
- METR 2026 update: partly, 0.35 (label "context")
- Anthropic internal study: unknown (label "context; never beats a judgment")

Below, one dashed card "source added next month" with an arrow to the same claim and the caption "inherits the verdict; nothing is re-judged". Caveat footnote: "the verdict is stored on the first source's assertion for schema reasons; the report pools all verdicts on a claim".

### V3 (conceptual): The two-tier verdict rule

A horizontal confidence axis 0 to 1 with a vertical wall at 0.5 labelled "AI guess cap (PRIOR_CAP)". Three rows, each a real claim:

- Row A, override: "AI coding tools amplify experienced engineers far more than novices". AI guess `partly` at 0.45 (dot left of the wall); METR verdict `wrong` at 0.60 (dot right of the wall, filled). Result badge: PROBABLY WRONG, "decided by METR 2025 RCT".
- Row B, held: "LLM output quality degrades as the context window fills..." AI guess `right` recorded 0.80, drawn as a hollow dot at 0.80 with an arrow pulled back to 0.50 ("counts as 0.5"); vibe-coding review `partly` at 0.30 (dot left). Result: LEANS RIGHT (dashed), "AI guess stands; 1 study as context".
- Row C, tie: "Fast automated feedback loops (tests, type checks) set the ceiling on AI coding output quality". AI guess capped at 0.50; Airbnb migration `right` at 0.50. Result: LEANS RIGHT, "decided by Airbnb migration" with the label "equal confidence: the stronger method wins (source > prior)".

Legend: the four site bands (0.9 almost certainly, 0.75 very likely, 0.6 probably, under 0.6 leans + dashed). Footnote: "unknown/untestable from a study never replaces a judgment".

### V4 (quantitative): Verdict mix and study coverage per topic

Panel 1, one stacked horizontal bar per topic, five segments in site order and site colours (right, partly, wrong, untestable, unknown), values and shares:

- ai-coding (385): 155 (40.3%), 188 (48.8%), 16 (4.2%), 17 (4.4%), 9 (2.3%)
- get-rich-quick (708): 290 (41.0%), 247 (34.9%), 134 (18.9%), 27 (3.8%), 10 (1.4%)
- inflation-2026 (252): 132 (52.4%), 61 (24.2%), 46 (18.3%), 0, 13 (5.2%)
- software-practices (413): 97 (23.5%), 259 (62.7%), 5 (1.2%), 40 (9.7%), 12 (2.9%)

Panel 2, per topic, three numbers as a dot-and-bar or small multiples: claims with any study document / study-decided / AI-guess-only, as shares of claims:

- ai-coding: 138 (35.8%) / 54 (14.0%) / 247 (64.2%)
- get-rich-quick: 149 (21.0%) / 59 (8.3%) / 559 (79.0%)
- inflation-2026: 120 (47.6%) / 107 (42.5%) / 132 (52.4%)
- software-practices: 172 (41.6%) / 59 (14.3%) / 241 (58.4%)

Units: claims. Threshold line to mark: none; but annotate inflation ("official data series settle factual claims cheaply") and get-rich-quick ("pitch claims about hypothetical individuals: few datasets").

Optional panel 3: pro-hype wrong/total as four fractions: 8/10, 102/120, 24/25, 0/6.

### V5 (quantitative, small): What the studies changed, by direction

A single diverging bar or a 5-cell strip for all four topics combined (66 overrides): right->wrong 2, partly->wrong 14, right->partly 30, partly->right 19, wrong->partly 1. Per-topic breakdown if space: ai-coding 0/1/4/5/0, get-rich-quick 0/5/9/3/1, inflation 2/4/13/2/0, software-practices 0/4/4/9/0. Caption: "the most common correction was 'true, but narrower than claimed'". Pair with the held count (121 where a weaker study disagreed and the guess stood).

### Optional V6 (conceptual): Source scoring arithmetic

The Joel Becker example as a table: 11 claims, verdict, confidence, how many others say it, credit. Score = mean(9 x 1, 2 x 0.5) = 0.86 -> "right (2)"; novelty = sum of credits = 1.83, with the single-source 0.80 row highlighted. Threshold strip for scaleScore: <= -0.25 mostly wrong, < 0.25 mixed, < 0.75 mostly right, else right.

---

## 7. Things to avoid saying

- Anything that pins a number to "today" without a date and commit. Every count in section 4 changes with the next batch; phrase as "as of 2026-10-16" or "at the time of writing" and, where the post must be durable, prefer ratios and the rule rather than the count. Expect the "coming soon" card to become a fifth topic.
- "Eight parallel agents", "eight commits", "shipped in a day", "14 studies", "366 claims", "221 sources", "one topic so far": all stale (section 1).
- "20 to 26 percent in field trials" as a store-backed figure. The store backs 26 percent (Microsoft/Accenture/Fortune-100 RCTs). The site copy still says 20 to 26; do not launder it through the post as if it were a verdict.
- GLP-1 in any form. The folder is gone.
- Any link into `jonborchardt/retire-sim` (private), its branch names, its design doc path, or the claim that the watcher is "open source" or "published". Safe: "a small TypeScript library in another repo; its agent contract is copied into video-knowledge as `.claude/skills/watcher/SKILL.md`". Do not promise it will be published.
- "The only client JavaScript is the tab bar and claim search" (README wording). Say "no framework, no hydration; a few small inline scripts" if it comes up.
- "Peer-reviewed studies" as a blanket term. Say "studies, data releases and reports".
- "The AI judges the claims." The AI guess is a capped starting point; the post should not imply the model is the arbiter. Equally, do not say the studies "prove" anything; the vocabulary is right/partly/wrong with a confidence.
- "Worth watching" as a boolean, or quoting a worth-watching count as if it were a judgment of the video rather than a label derived from score, novelty and redundancy (and note redundancy never fires).
- Naming the political speakers in the inflation topic as being "judged". The About page's framing: "It does not judge people or politics. Each verdict applies to one claim, in one period, against one body of evidence." Topic post 4 can handle this; post 1 should stay at the "a claim about a changing condition carries a date" level.
- The transcript cache or PDFs as part of the repo: they are gitignored; a fresh clone must re-fetch.
- Exact numbers from `work/` (group counts, merge-file sizes): gitignored, not reproducible by a reader.
- "Verdicts sit on the claim" literally in schema terms: they sit on an assertion and are pooled by the report. Fine for prose, wrong for a schema diagram.
- The watcher's `empirical` method or `rating` as features of this site: unused here (retire-sim's simulator uses them).
- The `recap` key of `report.json` and the `watched` flag: present in the library, unused by the site.
- Em dashes anywhere a reader sees (blog rule).

---

## 8. Slugs, titles, descriptions

Series (`video-knowledge`, already registered): description already in place: "A fact-checker for YouTube and blogs: claims pulled from hundreds of videos, merged into one canonical list, judged, and checked against studies, one topic at a time." Alternative one-sentence version if wanted: "What YouTube videos and blog posts claim, extracted into canonical claims, judged twice (an AI guess capped at 50 percent, then the studies), and scored back onto the sources: the method, then one topic per post."

Post 1 (already scaffolded as `evidence-belongs-to-the-claim`, seriesOrder 1; keep the slug):

- Title options (<= 60 chars): "Evidence belongs to the claim, not the video" (current, 44); "I built a fact-checker for YouTube. Here is the trick." (54); "One claim, twenty videos, one verdict" (36).
- Description (40 to 160 chars, double-quote in YAML if it has a colon): "How a YouTube fact-checker turns 546 videos and posts into 1,758 canonical claims, caps the AI guess at 50 percent, and lets 73 studies decide." (147) Or, durable: "A YouTube and blog fact-checker: claims extracted once, judged by a capped AI guess and then by studies, with every source scored on the claims it makes." (149)

Topic posts (one line each; slugs are free, none collide with existing posts or reserved slugs):

- `ai-coding-claims-vs-studies`: "Does AI make programmers faster? 214 sources, 385 claims, 13 studies" / "YouTube says 10x; the trials say about a quarter, and experts on their own repos got slower. Every AI-coding claim from 214 sources, judged." (seriesOrder 2)
- `get-rich-quick-claims-vs-data`: "Who gets rich from get-rich-quick? 708 claims checked" / "Day trading, dropshipping, MLM, prop firms, AI side hustles: 171 videos and posts, 708 claims, 102 of 120 sweeping promises judged wrong." (seriesOrder 3)
- `inflation-2026-claims-vs-bls-eia`: "Inflation, gas and tariffs in 2026: 252 claims against the data" / "Sixty-eight videos on inflation, gasoline and tariffs, 252 dated claims, 107 of them decided by BLS, EIA and NY Fed data." (seriesOrder 4)
- `software-practices-folklore-vs-evidence`: "TDD, pairing, trunk-based, no estimates: what the studies back" / "93 talks and essays, 413 claims, 29 open-access studies: most engineering advice comes out partly right, and the folklore mostly loses." (seriesOrder 5)

Order suggestion for the topic posts: ai-coding first (closest to the blog's audience and the idea file), software-practices second (same audience), get-rich-quick third, inflation last (most time-sensitive; its numbers age fastest and its bottom line is explicitly dated).

---

## Appendix: exact commands run (re-runnable from `F:\github\video-knowledge`)

Report-level numbers per topic (the idea file's snippet, adapted for four topics). Saved as `nums.cjs` in the scratchpad; run with `node <path>/nums.cjs` from anywhere (paths are absolute):

```js
const path=require("path");
const root="F:/github/video-knowledge";
for(const topic of ["ai-coding","get-rich-quick","inflation-2026","software-practices"]){
const r=require(path.join(root,topic,"report.json"));const t=r.topics[0];const c=t.claims;
const lean=require(path.join(root,topic,"lean.json"));
const eff={};for(const x of c)eff[x.effective]=(eff[x.effective]||0)+1;
const leanMix={};for(const x of c){const l=lean[x.id]||"(none)";leanMix[l]=(leanMix[l]||0)+1;}
const vids=r.videos.filter(v=>!v.supersededBy);
const docs=new Set(c.flatMap(x=>x.documents||[]));
const ww={};for(const v of r.videos)ww[v.worthWatching]=(ww[v.worthWatching]||0)+1;
const sc={};for(const v of vids)sc[v.scaled]=(sc[v.scaled]||0)+1;
console.log("=====",topic,"label:",t.label);
console.log({sources:vids.length,allVideoRecords:r.videos.length,superseded:r.videos.filter(v=>v.supersededBy).length,
blogs:vids.filter(v=>v.id.length>11).length,channels:r.channels.length,
claims:c.length,eff,withDocs:c.filter(x=>x.documents&&x.documents.length).length,
studyDecided:c.filter(x=>x.strongest!=="prior").length,
onlyAIguess:c.filter(x=>!(x.documents&&x.documents.length)).length,
hype:c.filter(x=>lean[x.id]==="pro-hype").length,hypeWrong:c.filter(x=>lean[x.id]==="pro-hype"&&x.effective==="wrong").length,
leanMix,studyDocs:docs.size,
surprises:t.surprises.length,overrides:t.surprises.filter(s=>s.overrides).length,held:t.surprises.filter(s=>!s.overrides).length,
contested:t.contested.length,commonlyWrongN:t.commonlyWrong.length,thinEvidence:t.thinEvidence.length,
worthWatching:ww,scaledMix:sc,
totalAssertions:c.reduce((n,x)=>n+x.asserted+x.denied,0)});
console.log("commonlyWrong:");for(const x of t.commonlyWrong)console.log(` - [${x.asserted}/${x.denied}] (${x.strongest} ${x.confidence}) ${x.text}`);
}
```

Site-level numbers, top/bottom sources, overrides, most-asserted and highest-confidence study-decided claims. Saved as `site.ts`; run from inside the repo (it uses `process.cwd()`): `cd F:\github\video-knowledge && npx tsx <path>\site.ts`:

```ts
import { loadTopic, topicNames } from 'F:/github/video-knowledge/src/lib/topics.ts';
for (const n of topicNames()) {
  const t = loadTopic(n);
  const src = (s: any) => `${s.kind === 'post' ? 'post' : 'video'} | ${s.channel} | ${s.title} | score ${s.score} | novelty ${s.novelty.toFixed(2)} | ${s.worthWatching}`;
  const ranked = t.sources.filter((s) => !s.superseded && s.score !== null);
  console.log('=====', n, t.label);
  console.log({ counted: t.counted, videos: t.videos, posts: t.posts, channels: t.channels, hours: +t.hours.toFixed(1), medianMinutes: +t.medianMinutes.toFixed(1), noCaptions: t.noCaptions, claims: t.claims.length, studies: t.studies, decided: t.decided, changed: t.changed.length, held: t.held.length, wrong: t.wrong.length, contested: t.contested.length, superseded: t.superseded.length, timesAsserted: t.claims.reduce((a, c) => a + c.asserted + c.denied, 0) });
  console.log('bottomLine:', t.bottomLine);
  console.log('TOP 5:'); t.top.forEach((s, i) => console.log(` ${i + 1}. ${src(s)}`));
  console.log('NEXT 5:'); t.next.forEach((s, i) => console.log(` ${i + 6}. ${src(s)}`));
  console.log('BOTTOM 5:'); ranked.slice(-5).reverse().forEach((s) => console.log(` - ${src(s)}`));
  console.log('CHANGED (study overrode AI guess), biggest move first:');
  t.changed.forEach((s) => console.log(` - [${s.saidBy} say it] ${s.prior}(${s.priorConfidence}) -> ${s.evidence}(${s.evidenceConfidence}) | ${s.text} | ${s.study}: ${s.note}`));
  console.log('MOST-ASSERTED 12:');
  t.claims.slice(0, 12).forEach((c) => console.log(` - [${c.asserted}/${c.denied}] ${c.verdict} ${c.confidence} ${c.decidedBy ? 'decided by ' + c.decidedBy : 'AI guess'} (${c.studies} studies) | ${c.text}`));
  console.log('STUDY-DECIDED, highest confidence 15:');
  t.claims.filter((c) => c.decidedBy).sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0) || b.asserted - a.asserted).slice(0, 15).forEach((c) => console.log(` - [${c.asserted}/${c.denied}] ${c.verdict} ${c.confidence} ${c.decidedBy} | ${c.text} | ${c.note}`));
  console.log('SUPERSEDED:', JSON.stringify(t.superseded));
}
```

Override direction tally and grand totals (`moves.ts`, same invocation):

```ts
import { loadTopic, topicNames } from 'F:/github/video-knowledge/src/lib/topics.ts';
const tot: Record<string, number> = {};
let counted = 0, claims = 0, asserted = 0, studies = 0, decided = 0, changed = 0, held = 0;
for (const n of topicNames()) {
  const t = loadTopic(n);
  const m: Record<string, number> = {};
  for (const s of t.changed) { const k = `${s.prior}->${s.evidence}`; m[k] = (m[k] || 0) + 1; tot[k] = (tot[k] || 0) + 1; }
  console.log(n, JSON.stringify(m));
  counted += t.counted; claims += t.claims.length; asserted += t.claims.reduce((a, c) => a + c.asserted + c.denied, 0); studies += t.studies; decided += t.decided; changed += t.changed.length; held += t.held.length;
}
console.log('ALL', JSON.stringify(tot), { counted, claims, asserted, studies, decided, changed, held });
```

Other checks used: `gh repo view jonborchardt/video-knowledge --json visibility` (PUBLIC) and `gh repo view jonborchardt/retire-sim --json visibility` (PRIVATE); `git log --format='%h %ci %s'` in video-knowledge (33 commits, 2026-10-15 00:09 to 2026-10-16 19:17 -0700); `git show --stat 2cccb43 | grep glp1` (glp1 removed); `diff ../retire-sim/watcher/SKILL.md .claude/skills/watcher/SKILL.md` (identical); the novelty worked example recomputed from `ai-coding/store/videos/Sf9vENm2GnE.json` against `report.json` (1.831 vs reported 1.8309).

The scratchpad copies of these scripts: `C:\Users\Jon\AppData\Local\Temp\claude\e--github2-blog\29f70957-666b-422e-b8eb-bcf207f26571\scratchpad\nums.cjs`, `site.ts`, `moves.ts`.


---

## Validation pass (2026-10-16, review-post)

Corrections applied to the draft after the expert checked it against the repo:

- Hand-written site copy per topic is the hero title, the lede and the bottom line (all in site.json), not one sentence.
- README step 5: new claims are checked against all documents and new documents against all claims; old pairs are never re-checked (old claims are re-checked against new documents).
- Only a newly created claim gets an AI guess and a lean tag; a reused claim gets neither (record.mjs, lean.json written on creation only).
- `watcher next --json` lists what needs extracting; the split into ~400k-character group files is done by the orchestrating session, not a script.
- "1 is about one unique, certain, correct point" describes novelty, not score.
- get-rich-quick overrides: 9 of 18 are right->partly; their lean tags are skeptic 7, calibrating 1, neutral 1 (the day-trading example is calibrating).
- Gasoline quartet ids: the un-suffixed id is the [spring 2026] claim; -2, -3, -4 are December 2025, 2025, early 2026.
- Override moves across topics sum to 66 with wrong->partly 1 included.
- scaleScore buckets: mean <= -0.25 -> -1; < 0.25 -> 0; < 0.75 -> 1; else 2.
- worthWatching labels also include "unjudged" (one ai-coding source) and "already covered by" (never fires; nothing sets watched).
- Engine signature is `weight = (v: VerdictRecord): number => ...` (store.ts L200).
- Prior confidence mode across all stores: 0.5 (596), 0.6 (367), 0.7 (275), 0.8 (184).
- The "developers overestimate" claim has 28 verdict records in the store, deduped to 5 distinct by (method, document); the site shows "(+3 more)" because four documents touch it.
- Row C in tier-viz: the Google migrations report is also right 0.50 and the vibe-coding review partly 0.35; Airbnb decides by list order. Left as a simplification.


---

## Revision pass (2026-12-21, write-post "revising an existing post")

Re-checked against the authority repo at local `main` `8772126`, read-only. This section supersedes sections 0, 4 and 6 above wherever they disagree; the October text is kept as the record of what the first draft was written from. Scope decided by the author for the rework: the post is about agents, transcripts, claims and documents only. It links no site and no repository, and it does not describe any page a reader could browse. The engine library stays described, not linked.

### What changed in the repo since the first brief

- Nine topics have a committed `report.json` (ai-coding, buy-now-pay-later, get-rich-quick, heat-pumps, inflation-2026, organic-food, software-practices, sovereign-citizens, world-war-3). extended-warranties was researched and parked with no report. A two-source `test-fixture` topic is excluded from every count.
- The briefs moved to `src/modules/evidence/briefs/` and there are eight: `collect`, `extract`, `merge`, `studies`, `sources`, `evidence`, `revision-note`, `new-sources`.
- A topic runner (2026-11-01) added agents for listing sources (`collect.md`), judging which new claims are the same proposition (`merge.md`) and finding documents (`studies.md`, "It judges nothing"), with scripts `dedupe`, `collide`, `fetch-doc`, `thin` around them. Earlier topics were listed and merged by hand.
- The engine's ordering rule has a step 0: per (method, document) only the latest record counts; on an exact tie of weight, method and date the record later in the pooled list wins.
- Document verdicts recorded since 2026-10-27 carry `applicability` (`direct | partial | contextual`). The engine's `strongest()` does not read it.

### Numbers (all re-run 2026-12-21 from `topics/*/report.json` and the stores)

| Topic | Sources (video + post) | Claims | Document decides | Any document | Right / Partly / Wrong / Untestable / Unknown | Documents cited | Sources below zero | Mean score |
|---|---|---|---|---|---|---|---|---|
| ai-coding | 214 (179 + 35) | 385 | 63 | 157 | 157 / 186 / 16 / 17 / 9 | 31 | 1 of 213 | 0.72 |
| buy-now-pay-later | 74 (61 + 13) | 135 | 47 | 73 | 96 / 27 / 3 / 2 / 7 | 9 | 0 of 74 | 0.92 |
| get-rich-quick | 171 (146 + 25) | 708 | 66 | 170 | 287 / 251 / 134 / 26 / 10 | 42 | 38 of 171 | 0.42 |
| heat-pumps | 119 (81 + 38) | 199 | 93 | 148 | 122 / 55 / 17 / 0 / 5 | 29 | 1 of 119 | 0.72 |
| inflation-2026 | 68 (68 + 0) | 252 | 109 | 122 | 132 / 62 / 46 / 0 / 12 | 17 | 9 of 68 | 0.61 |
| organic-food | 129 (95 + 34) | 182 | 71 | 111 | 94 / 46 / 34 / 3 / 5 | 39 | 13 of 129 | 0.54 |
| software-practices | 93 (46 + 47) | 413 | 65 | 184 | 96 / 263 / 4 / 39 / 11 | 42 | 0 of 93 | 0.62 |
| sovereign-citizens | 134 (101 + 33) | 234 | 112 | 141 | 76 / 17 / 141 / 0 / 0 | 23 | 59 of 134 | 0.15 |
| world-war-3 | 83 (83 + 0) | 452 | 165 | 293 | 184 / 172 / 66 / 14 / 16 | 49 | 7 of 83 | 0.50 |
| **Nine topics** | **1,085 (860 + 225)** | **2,960** | **791** | **1,399** | 1,244 / 1,079 / 461 / 101 / 75 | **281** | | |

- Assertions recorded: 7,400. Guess is the deciding verdict: 2,169 of 2,960 (73.3 percent). No document at all: 1,561 (52.7 percent).
- A document decides right or wrong at 0.75 or more: 153.
- Overturns (document overrides the guess): 142 = partly to right 62, right to partly 50, partly to wrong 25, right to wrong 3, wrong to partly 2. "True but narrower" is no longer the commonest correction.
- Claims decided by a document under 0.5 confidence: world-war-3 67 (the earlier report said 68; 67 is what the committed report gives).
- buy-now-pay-later has zero contested claims (asserted and denied).
- Top ai-coding source is still the Stanford talk by Joel Becker of METR: bucket 2, novelty 1.87; its single-source claim (right 0.80) earns 0.80 of that.
- ai-coding has two superseded sources; `changed-minds.json` holds 30 speaker pairs, 2 ruled `changed`, 11 `evolved`, 17 `same`.

### The calibration commit (`c625937`, 2026-10-16), verbatim from its body

"The first pass marked most pitch claims "partly" (right mechanism, wrong scope), which scores +0.5, so only 3 of 127 sources scored negative." "Re-judged 114 pro/pro-hype claims whose winning verdict was a prior "partly": 55 wrong, 53 partly, 6 right." "Batch 2: 45 scheme-pitch videos ... 95 new claims." "Now 172 sources, 38 scoring negative; mean source score 0.71 -> 0.42." Caveat: re-judging and new videos landed together. Current state: 38 of 171 below zero, mean 0.42.

Brief text that came out of it (`extract.md` step 2 and 4, `sources.md` step 4) is quoted in the post verbatim, with inner double quotes changed to single where the post nests them.

### The gate (`src/modules/evidence/thin.ts`; thresholds `minSources 40`, `minStudies 12`, `minDecided 0.5`)

`npx tsx src/modules/evidence/cli-research.ts thin <topic>` (read-only), run on every topic:

| Topic | Output |
|---|---|
| ai-coding | THIN: 157 of 385 (41%) |
| get-rich-quick | THIN: 170 of 708 (24%) |
| inflation-2026 | THIN: 121 of 252 (48%) |
| software-practices | THIN: 183 of 413 (44%) |
| buy-now-pay-later | SUFFICIENT: 73/135 |
| heat-pumps | SUFFICIENT: 146/199 |
| organic-food | SUFFICIENT: 108/182 |
| sovereign-citizens | SUFFICIENT: 141/234 |
| world-war-3 | SUFFICIENT: 291/452 |
| extended-warranties | THIN: 11 of the 12 study documents it needs; 62 of 290 (21%) |

The gate's "decided" counts any claim with a document verdict of right, wrong or partly, which is looser than "a document is the deciding verdict" (extended-warranties: 24 of 290 by the stricter measure). Only buy-now-pay-later and extended-warranties went through the runner; the other seven topics predate it. Parked reason as recorded: "the topic is thin: 11 of the 12 study documents it needs; 62 of 290 claims decided by a study (21%, under the 50% it needs) after 3 study rounds". Run summary (commit `ba294cb`): 67 videos and 23 posts collected, 86 fetched, 290 claims, three study rounds, 11 documents, 70 verdicts on 62 claims.

Three fixes from that run, all 2026-11-01: `33166c2` (merge agent named a later batch's text as canonical; first mention in record order is now the creation), `9ab2c6f` (checking agent wrote an id the store lacks; the check now names the nearest), `81a7f55` (sources with no claims looped extract, merge, record; the runner now remembers what was read).

### The end-to-end claim: `heat-pumps/heating-heat-pump-costs-less-natural`

Created in an extraction batch (entry quoted in the post verbatim, source id omitted on purpose), reused by 25 later mentions, 10 of them denying. Store: 16 assert, 10 deny. Verdicts in recorded order, all dated 2026-10-18: guess partly 0.5; Wilson 2024 partly 0.55; EIA state prices partly 0.40; Edwards 2024 wrong 0.50; RMI 2018 wrong 0.50; Cadmus 2016 wrong 0.50; PNNL 2025 wrong 0.20; Bernard 2024 (NBER, UK) wrong 0.55; Canadian Climate Institute 2023 partly 0.40. Report row: `strongest: source`, `effective: wrong`, `confidence: 0.55`, deciding note about UK gas boilers on a flat tariff ("boilers, not furnaces"). Band: "leans wrong". Name no channel on either side of this claim.

The merge example in the post is group 3 of the topic's merge file: three ductwork wordings became one claim.

### Visuals after the rework

- `claim-viz.svg`, `tier-viz.svg`: unchanged, still accurate.
- `pipeline-viz.svg`: redrawn as five agent steps alternating with five script steps and the gate.
- `tie-viz.svg`: new, the nine verdicts above on a confidence axis.
- `gate-chart.svg`: new, replaces `mix-chart.svg`; per topic, the gate's share and the document-decides share against the 50 percent line.

### Left out on purpose

Costs per run, anything about a public site or its labels, the names of channels and sellers, the name of the developer behind the two superseded sources, and any link into either repository.
