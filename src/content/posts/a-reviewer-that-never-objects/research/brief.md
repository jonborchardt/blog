# Domain brief: "A reviewer that never objects" (orch series, last post)

Verified 2026-12-21 local (2026-12-22 about 04:00 UTC) against orch at `8e49be1`. Labels: **[read]** file read today, **[ran]** query or tool run today, **[inferred]** derived.

One outline item is wrong and one is unsupported; both matter for the prose:

- **The "48" is mislabeled.** The 48 findings are not "fixed, no next-round verdict to confirm". They are "fixed, and the same reviewer asked for changes again in the next round".
- **The repo never says why security stays.** No decision record, README or doc states a reason, so that argument is yours to make, not a quote.

## 1. The draw

`src/core/roles.ts:347-356` **[read]**, unchanged from the starting material:

```ts
/**
 * One model from a role's pool for a job: uniform, and fixed for the job because it depends only
 * on a stable hash of the job id and role (never Math.random or a seeded PRNG).
 */
export function drawModel(jobId: string, role: string, pool: readonly Model[]): Model {
  const n = createHash('sha256').update(`${jobId}:${role}`).digest().readUInt32BE(0);
  const m = pool[n % pool.length];
  if (m === undefined) throw new ValidationError(`Empty model pool for ${role}`);
  return m;
}
```

The function signature is at line 351. `MODELS = ['opus', 'sonnet', 'haiku', 'fable', 'inherit']` is at `roles.ts:11` **[read]**.

Decision record `docs/decisions/2026-11-25-model-pools-per-job-draw.md` (ticket 0168, PR #182, merged 2026-11-25 22:44 UTC), verbatim **[read]**:

- **In code:** "Why random: the factory runs a continuous experiment on real work. A uniform draw spreads each model over the same mix of tickets, so later comparisons are not biased by who chose which model for which job. The draw is in TypeScript, never in skill prose or an agent's judgement, so it cannot be steered and the evidence is not a claim."
- **Per job:** "Why per job: a model that changed between rounds or sessions would mix two models' work in one result and make the record unreadable. Hashing the job id and role gives the same answer on every call, platform, and Node version without storing a seed. The event is written once, in the job's insert transaction, so a later pool edit does not change a running job."
- **Hash includes role:** the record's opening says "`createJob` draws one model per role, uniform over the pool, from a sha256 of the job id and role, and records the draw as the job's `models.drawn` event. Review rows carry the reviewer's model and whether it matches the builder's."
  - The record never spells out the consequence that each role draws independently. It follows from the code **[inferred]** and shows in the data **[ran]**: of the 72 jobs reviewed in the window, 37 had both models among their four reviewers.
- **No exclusion:** "Why no exclusion rule: forcing a reviewer to differ from the builder would make "same model judged its own work" impossible to observe, and that is one of the things the experiment measures. The `sameAsAuthor` flag records it instead."
- **Never adapted:** "Why the person prunes: what counts as a bad model is a judgement about results the person reads (metrics are a later ticket). orch never removes, reweights, or adapts a pool; it only draws and records."

The first `models.drawn` event is 2026-11-26T04:09:36Z; there are 347 such events today **[ran]**.

## 2. The count (frozen: a closed window)

All figures below are recomputed today from the `reviews` table, opened read-only. The population is reviews with a verdict in roles code-quality, ui-design, ux and accessibility. The window is derived as the tour derives it: the span in which both models have reviews. **[ran]**

| Figure | Outline | Today | Status |
| --- | --- | --- | --- |
| Window | 2026-11-26 10:06 to 2026-11-28 23:14 UTC | 2026-11-26T10:06:01Z to 2026-11-28T23:14:14Z | confirmed, frozen |
| Sonnet objections | 3 of 151 | 3 of 151 (2.0%) | confirmed, frozen |
| Haiku objections | 29 of 162 | 29 of 162 (17.9%) | confirmed, frozen |
| Jobs with an objection | 3 of 55 vs 21 of 54 | Sonnet 3 of 55, Haiku 21 of 54 | confirmed, frozen |
| First-round reviews only | n/a | Sonnet 3 of 98, Haiku 24 of 94 | frozen |
| Sonnet outside accessibility | 0 of 111 | 0 of 111 (42 + 37 + 32) | confirmed, frozen |

Per role, in the window (objections of reviews):

| Role | Sonnet | Haiku |
| --- | --- | --- |
| accessibility | 3 of 40 | 8 of 31 |
| code-quality | 0 of 42 | 6 of 58 |
| ui-design | 0 of 37 | 4 of 34 |
| ux | 0 of 32 | 11 of 39 |

- **By repository, in the window:** orch Sonnet 2 of 65, Haiku 14 of 85; a second repository Sonnet 1 of 86, Haiku 15 of 77. The direction is the same in both. Only two repositories had reviews in the window.
- **The per-job counts overlap.** 55 and 54 are not disjoint sets: 72 jobs in total, 37 of them reviewed by both models (in different roles). Do not write "55 jobs versus 54 other jobs".
- **The three Sonnet objections** were all round 1, on three different jobs, 2026-11-27 and 11-28. The summaries, paraphrased: a status region re-announced every second; a link nested inside a button-role element; a control that dropped keyboard focus when disabled on click.
- **The removal:** the last Sonnet draw for any of the four roles was 2026-11-28T21:35:59Z, and the next draw was 22:58:39Z. That is 83 minutes between consecutive draws. A person edited the pools, and the config is a user file outside git **[read: decision record + tour]**.
- **"An objection"**, verbatim from `docs/tour.md` ("Model comparison") **[read]**: "A review counts once it has a verdict and an objection is a `changes` verdict, as `/api/agents` counts them. The window is the span in which the four roles' reviews carry both models; the removal is bracketed by the last draw of Sonnet for those roles (`models.drawn` events) and the next draw." Verdicts in the table are only `pass`, `changes`, or null while running **[ran]**.
- **Significance:** the tour says "the two-proportion z of 3 of 151 against 29 of 162 is about -4.6, past 1.96" **[read]**; `MIN_SAMPLE` is 20.

Drifting figures, for context only **[ran]**:

- Haiku whole record, four roles: 207 of 1,139 (18.2%). Since the removal: 179 of 981.
- Sonnet whole record, four roles: 3 of 157. Six reviews fall before the window opens.
- Before models were recorded (the agent files defaulted these roles to `sonnet`): 12 of 398 (3.0%). That this was Sonnet is **[inferred]**.

## 3. Were the objections worth making (drifts, except the Sonnet rows)

Source: orch's own `agents()` read model (the code behind `GET /api/agents`), run today on a read-only snapshot of the database **[ran]**. Rows are Haiku, four roles, whole record, including jobs where a model fell back.

| Outcome | Count | By role (code-quality / ui-design / ux / accessibility) |
| --- | --- | --- |
| Real catches | 133 | 30 / 28 / 41 / 34 |
| Fixed, but the reviewer asked for changes again | 48 | 8 / 9 / 18 / 13 |
| Unresolved (fixed, no next-round verdict) | 0 | n/a |
| False alarms | 6 (5 overruled, 1 vanished, 0 declined) | 3 / 0 / 3 / 0 |

- **133 and 6 are confirmed.** The 48 is confirmed as a number but not as labeled.
- **What the 48 means**, from `src/core/findings.ts:159-168` **[read]**: "A fixed finding is a real catch when the raising reviewer passed the next review round, plain fixed when it asked for changes again, and unresolved when it gave no verdict there."
- `docs/dashboard.md` lists the same buckets: "real catches (fixed, and it passed the next round), fixed but changes again, unresolved (fixed, no next-round verdict), false alarms (declined, overruled by an APPROVE, vanished)" **[read]**.
- **The decision record is stale here.** It names only catch and unresolved, and omits the "fixed but changes again" bucket. The code wins.
- **The credit is per reviewer verdict, not per finding.** "Changes again" can mean the fix was inadequate, or that the reviewer found something new **[inferred from the code]**.
- **Sonnet, four roles:** 1 real catch (ui-design) and 0 false alarms. Its three accessibility objections have no attributed outcome in the read model. I did not trace why; do not claim they were or were not catches.

Definitions, verbatim from `docs/decisions/2026-11-25-attributed-findings.md` (ticket 0169, PR #183, merged 2026-11-26 00:28 UTC) **[read]**:

- "Every `[BLOCKING]` line of `round-N/consolidated.md` ends with `(reviewers: <names>)`, and the next `build.md` answers each finding `N.k` as `fixed` or `declined — <reason>`." This quote contains an em dash; paraphrase it or put it in code formatting, given the blog's rule.
- "Why these outcomes: fixed, declined, overruled (declined, then an APPROVE), vanished (the job finished unanswered), and open (excluded). A fixed finding is a real catch only when the raising reviewer passes the next round; with no next-round verdict it is unresolved and counts as neither catch nor false alarm. Vanished counts as a false alarm because the ticket says so, though a missing answer is weak evidence; excluding open and unresolved findings limits the damage."
- "It advises the person who edits the pools; nothing in orch edits `factory.json` or a pool."

Two caveats that must stay:

- A "real catch" means the builder changed the code and the reviewer then passed. A compliant builder fixing a nitpick scores as a catch. Nothing measures whether a user would have met the defect.
- The findings counts cover the whole record, not the window. The tour itself declined to show a windowed catch count: "The preview's "79 real catches" is not shown: no windowed source for it came out of this sitting." Do not present 133 as a window figure.

## 4. The removed reviewer (frozen)

`docs/decisions/2026-11-24-drop-web-platform-reviewer.md` (ticket 0141, PR #161), verbatim **[read]**:

- "The `web-platform` role is removed from `ROLES` and its agent (`agents/factory-reviewer-web-platform.md`) is deleted. UI jobs now plan three UI reviewers: `ui-design`, `ux`, and `accessibility`. The one web-platform check worth keeping moves into the ui-design reviewer's ownership: flag a large jump in bundle size (a new heavy dependency or import) or a misused browser API."
- "In 65 recorded runs the web-platform reviewer returned PASS every time. Its remaining ownership (caching, network behaviour, browser compatibility, rendering performance) matters little for a dashboard served on loopback only, so it cost a reviewer run per UI round for no findings."
- "`orch install` never prunes removed agents: an existing `~/.claude/agents/factory-reviewer-web-platform.md` link or managed copy stays until a person deletes it. Nothing plans it, so it is harmless."

The moved check is present today in `agents/factory-reviewer-ui-design.md`: "Also flag a large jump in bundle size (a new heavy dependency or import) or a misused browser API." **[read]**

Numbers **[ran]**:

- **68 verdicts, 68 pass, 0 changes: confirmed.** They span 49 jobs, rounds 1 to 5, all in orch's own repository.
- **65 versus 68:** the record says 65, the count when it was written. 67 existed at the decision commit, and one in-flight job added the last.
- **Dates:** the agent file was added 2026-11-13 and deleted in a commit dated 2026-11-24 18:33 PST, merged 18:54 PST (2026-11-25 02:54 UTC) **[ran: git log]**. The first verdict is 2026-11-15T17:28Z and the last 2026-11-25T03:16Z. So it existed about eleven days in the repo, and its verdicts span under ten.
- **This removal predates the model draw.** Pools landed on 11-25, so no model is recorded for any web-platform review. It is a separate case from the Sonnet one, linked by the lesson and not by the mechanism.

Scope caveat: the decision is about a loopback-only dashboard. It says nothing about that reviewer's worth on a public site.

## 5. A high pass rate alone is not the argument

All reviewers, whole record today, as pass / changes (drifts) **[ran]**:

| Reviewer | Pass | Changes | Reviews | Changes rate |
| --- | --- | --- | --- | --- |
| security | 658 | 10 | 668 | 1.5% |
| correctness | 652 | 16 | 668 | 2.4% |
| code-quality | 607 | 61 | 668 | 9.1% |
| ui-design | 303 | 39 | 342 | 11.4% |
| accessibility | 284 | 58 | 342 | 17.0% |
| ux | 278 | 64 | 342 | 18.7% |
| web-platform | 68 | 0 | 68 | 0% |

- **Security has drifted.** It is 658 of 668 today, not 654 of 664. Date the figure or use the current one.
- **Why security stays is not written down anywhere.** I searched the decision records, README, `docs/workflow.md`, `docs/overview.md` and the agent files. The repo states only that it runs:
  - README: "three always-on reviewers (security, correctness, code quality) plus three UI reviewers when the diff renders UI" **[read]**
  - `docs/workflow.md`: "`security`, `correctness`, and `code-quality` always review." **[read]**
  - It is also the only reviewer whose default model is Opus, and its pool is Opus only **[read + ran]**.
- **The argument has to be the author's.** The honest basis is the web-platform record's own two-part rationale: zero findings and an ownership that "matters little" for this product. Security's ownership (trust boundaries, secrets, injection, authorization, dependency risk, per its agent description) does matter for a tool that merges unattended. That contrast is **[inferred]**, not quoted.

Facts that support it **[ran]**:

- **Security has objected:** 10 changes verdicts across 8 of 473 jobs.
- **Its attributed findings:** 5 real catches and 0 false alarms (whole record, since attribution began 2026-11-25).
- **Caveat on its rate:** 7 of the 10 objections predate model recording (7 of 170). Since then, on Opus, it is 3 of 498 (0.6%).
- **Same rounds as web-platform:** in the 68 rounds where web-platform reviewed, code-quality and correctness also objected 0 of 68. Security objected 1, ui-design 1, ux 2, accessibility 7. Two reviewers that stayed had the same zero on the same work, so zero objections was plainly not sufficient grounds by itself.

## 6. What this cannot show (keep these)

- **Not a ranking.** This is an objection rate under one set of prompts (the same agent definitions for both models), not a measure of which model is right. A low rate is either a rubber stamp or an accurate "this is fine".
- **Aliases only.** No version string is stored on a review, a draw or a job **[read: schema, `MODELS`]**. The starting material's mapping to specific versions came from session transcripts outside the repo; I did not re-verify it. Its safe wording stands: the aliases as Claude Code resolved them at the time.
- **Cost was not measured.** "Per-review tokens need ticket 0083." **[read]** Median review time is recorded but is not a cost.
- **Not independent samples.** Reviews cluster in jobs and rounds. The per-job cut is the safer statement, with the overlap noted above.
- **Small and narrow.** 2.5 days, two repositories, one person's tickets, and builders that were only Opus or Fable. In the window, no reviewer in these roles ever shared the builder's model (0 of 313) **[ran]**.
- **Cannot be extended.** The comparison ended when Sonnet was removed from the pools.
- **Not the reviewers that matter most.** Security never had a second model. Correctness on Opus against Sonnet reads "9 objections in 290 reviews vs 2 in 209; too few reviews to tell" today **[ran]**.

## 7. Builders (drifts)

From the `agents()` read model today **[ran]**: Fable 87.4% first-pass verification over 165 jobs drawn; Opus 87.7% over 157 jobs drawn.

- The exclusions match the tour's: jobs with no recorded model, and 25 Opus jobs reached by fallback (84%).
- The implied fractions are 139 of 159 and 135 of 154 **[inferred, by the tour's own method]**.
- **Correction:** the outline's 87.4% / 87.3% is a few days stale. Today it is Opus 87.7%, Fable 87.4%. Still a tie; date whichever you use.
- The tour's frozen 2026-12-08 snapshot was Opus 87.3% (89 of 102) and Fable 87.2% (95 of 109) **[read]**.
- **Definition** (tour) **[read]**: "Jobs whose first finished verification run passed, over those jobs with a finished run".
- A tie in first-pass verification does not say the code is equally good.

## 8. Other corrections and context

- **Pools today** **[ran, via the read model]**: the four roles are Haiku only. Sonnet remains in the simplifier and correctness pools.
- **Stale docs:** `docs/workflow.md` still gives Sonnet as the default model for "the other reviewers" **[read]**. That is the code default (`roles.ts`), not the author's configuration. Say "my configuration", not "orch's default".
- **A current advisory note** from the read model, as a live example of the notes the decision describes **[ran]**: "code-quality on haiku objects more often than on sonnet (59 objections in 451 reviews vs 0 in 48)." Its confidence label is "low" because the smaller sample is 48.
- **The tour's snapshot is frozen** at 2026-12-08 18:44 UTC and matches the window figures exactly **[read]**.

## 9. The strongest story

Lead with the 111: in code quality, UI design and UX, one alias reviewed 111 changes in two and a half days and asked for nothing. A hash put the other alias on the same mix of work, and it asked for changes about one time in six.

The draw is what makes that comparison worth reading; that is the mechanism beat. Then the turn: zero objections is a prompt to look, not a verdict.

- Web-platform went because of zero objections plus an ownership that did not matter here.
- Security, correctness and code-quality have near-zero stretches too, and they stay.

The honest close is that the record shows who objected and whether the builder complied, not who was right.

Avoid framing it as "the cheaper model won". The data cannot carry that, and section 6 says why.

## 10. Proposed visuals

**Visual 1: four pairs of dot rows, by role (the window).** One dot is one review with a verdict. A filled dot is a `changes` verdict; a hollow dot is a `pass`.

| Role | Sonnet row (filled / total) | Haiku row (filled / total) |
| --- | --- | --- |
| code-quality | 0 / 42 | 6 / 58 |
| ui-design | 0 / 37 | 4 / 34 |
| ux | 0 / 32 | 11 / 39 |
| accessibility | 3 / 40 | 8 / 31 |

- Totals: 3 of 151 and 29 of 162.
- Caption must state: the window (2026-11-26 10:06 to 2026-11-28 23:14 UTC), that model names are aliases, and that a filled dot means "asked for changes", not "was right".
- Three empty Sonnet rows make "all three were accessibility" visible without a sentence.

**Visual 2: one stacked horizontal bar of the Haiku findings' outcomes.** One unit is one attributed blocking finding credited to a Haiku reviewer in the four roles, whole record as of 2026-12-22 UTC.

| Segment | Value | Meaning |
| --- | --- | --- |
| Real catch | 133 | builder answered "fixed", the same reviewer passed the next round |
| Fixed, changes again | 48 | builder answered "fixed", the same reviewer asked for changes again next round |
| False alarm | 6 | 5 declined then approved anyway (overruled), 1 never answered (vanished) |

- Total 187. Open and unattributed findings are excluded.
- Label the middle segment exactly as above, not "unconfirmed".
- The caption should carry the limit: a catch means the builder complied and the reviewer was satisfied.

**Optional small table instead of a second figure:** the section 5 pass/changes table, with web-platform as the only row at zero, and the note that code-quality and correctness were also 0 of 68 on those same rounds.

## Method notes

- **Database:** opened with `node:sqlite` in `readOnly` mode.
- **Findings and builder figures:** no dashboard was running, and none was started. A `VACUUM INTO` snapshot was taken from a read-only connection into a scratch directory outside both repositories, orch's own `agents()` function from `src/server/api.ts` was run on that copy, and the snapshot was deleted.
- **Repo untouched:** nothing in the orch repo or its live database was written. `git status` is clean.

## Validation pass on the finished draft (2026-12-22 06:35 UTC, orch at `8e49be1`)

Every number, quote and figure in the draft was rechecked against the repo and the database (read-only). No factual errors. All closed-window figures are confirmed frozen. The "as of December 21" figures are accurate for that date in local time (the reviewer table matched exactly between 03:33 and 04:08 UTC on 12-22); they have drifted since (security 663 / 10, UX 281 / 65, Fable 87.6%).

Corrected in the post:

- **"about 155 jobs each"** was loose. On December 21 the rates sat over 154 Opus jobs and 159 Fable jobs. Now "about 155 and 160 jobs".
- **"All three of Sonnet's objections were accessibility findings."** They are three `changes` verdicts from the accessibility role. Two of those rounds have no `[BLOCKING]` line in the consolidated review, and the third's only blocking line is tagged `ux`, so "findings" (orch's term for attributed blocking lines) was the wrong word. Now "came from the accessibility reviewer".
- **The window is the span in which the four roles' reviews carry both models, not the span the pools held both.** Both aliases were drawn from 2026-11-26 04:09 UTC, and the window's last 98 minutes are jobs drawn before the removal. The post now attaches the timestamps to the reviews, not to the pools.

Caveats the expert raised, left to the author:

- **Tokens.** "orch doesn't record tokens per review" is literally true, but orch has recorded tokens per role per session since 2026-11-28 17:45 UTC, about five hours before the window closed. Only 11 of the 73 jobs that drew Sonnet for one of the four roles have it. `docs/decisions/2026-11-25-attributed-findings.md` still says "Per-review tokens need ticket 0083", which is stale.
- **"One reviewer" and the 111.** The 111 is one model alias across three reviewer roles. The body says so; the frontmatter description says "one reviewer".
- **Findings are credits, not findings.** The read model credits every reviewer named on a blocking line, so a line tagged to two Haiku reviewers counts twice. The gate checks that a tagged reviewer recorded a review that round, not that its verdict was `changes`: 15 of the 187 Haiku credits name a reviewer whose verdict that round was `pass`. One blocking line co-tagged to Sonnet's UI design reviewer (verdict `pass`) is credited to Sonnet as a real catch; "asked for nothing" is true by verdict, which is how the post defines an objection.
- **"Whole record" for findings starts 2026-11-25**, when attribution began. Earlier consolidations and open findings are excluded.
- **65 to 68.** 67 verdicts existed at the removal commit and one arrived after the merge; two of the three extra came while the removal was being built.
- **One exception to "a later pool edit doesn't touch a running job":** a model-limit fallback can switch a role's model mid-job using the current pool. It has fired only for builder and spec writer, never for a reviewer.
- **Builder comparison exclusions:** jobs from before draws were recorded, and 25 jobs that fell back from Fable to Opus.
- **Security's 1.5% blends two eras** (7 of 170 before models were recorded, 3 of 503 on recorded Opus as of this pass).

## Follow-up edits (2026-12-22, author's decisions)

- **Tokens caveat resolved.** The post now says orch only began recording tokens per reviewer role on November 28, hours before the window closed (2026-11-28 17:45 UTC against a 23:14 UTC close, per the validation pass above).
- **"One reviewer" caveat resolved.** The frontmatter description now says "one model that had asked for nothing in 111 reviews".
- **Live December 21 figures softened in the post.** The closed-window figures, 133 / 48 / 6 and 68 of 68 are unchanged. The exact values stay in sections 5 and 7 above.
  - Security's 658 of 668 (heading and table) is now "passes nearly every time"; the reviewer table keeps only the changes rate, dated December 21.
  - Security's "5 real catches" is now "a handful of real catches".
  - Builders' 87.7% and 87.4% over about 155 and 160 jobs is now "tied ... about seven jobs in eight, over more than 150 jobs each" (154 and 159 on December 21).

## Appended from the outline report (model versions)

orch's records hold only aliases. Claude Code's own session transcripts for factory job worktrees (outside the repository) show `claude-sonnet-5-5` as the only Sonnet id and `claude-haiku-5-5` as the only Haiku id on any assistant message in the comparison window. That the ids ran in factory sessions in the window is verified; that the aliases mapped to them is inferred (no other id appears), and the transcripts do not tie a model id to a named review. Safe sentence: "the aliases `sonnet` and `haiku`, which Claude Code resolved to Sonnet 5.5 and Haiku 5.5 at the time", never "review X was written by model Y".
