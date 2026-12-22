# Domain brief: "Every rate as n of m" (orch reporting form)

Written by the authority agent working read-only inside the orch repository. Read at orch commit `8e49be1` (2026-12-17), clean tree, installed build 0.1.0; `orch metrics` run on 2026-12-21 local (2026-12-22 UTC). Controllers were running, so live counts will keep moving.

**Three things to fix before drafting:**

- The effort claim "after changing the default to 1.8 h, 51 of 73" is not what that row measures (section G).
- Output lines do not label counted versus derived; only the docs do (section E).
- "Numbers can come later" is in a ticket body in the database, not in any repo file (section B).

## A. Strongest story

- **Rules before data.** The definition of finished was committed 2026-11-28 22:01 PST (`1371e26`). `orch metrics` and its rules page landed two hours later (`b145e3e`, 2026-11-29 00:06 PST). The n-of-m, `n/a`, cohort and exact/derived rules are all in that first commit and unchanged since.
- **The form reaches the absences.** `reused: not recorded (0 covered)` is a metric that exists only to say it cannot be computed. `unnecessary` is a class with no code "because no rule identifies one".
- **The estimate story is the cleanest arc.** A silent default (24 h) made up 77 of 193 samples. The fix was a new default plus a standing report line, not a model.
- **The trap example.** The top rework cause by hours was mostly one job, and mostly that job parked. Durations are clock gaps, not work.
- **`unknown` is the largest single cause code today** (39 incidents). That shows the rule being paid for, and it is a statement about form, not results.
- **The rule has documented exceptions,** and the docs name them (section I). The post is more credible if it says so.

## B. Quotes verified verbatim

| Quote | Status | Where | Written |
| --- | --- | --- | --- |
| "Numbers can come later; the intended outcomes cannot." | Verbatim, but **not in any tracked file**. It is the last sentence of the Problem section of ticket 0295's body (database), seen via `orch ticket show 0295`. | ticket 0295 | created 2026-11-29T03:17:53Z (2026-11-28 evening PST) |
| "**A threshold is never invented.**" | Verbatim | `docs/completion.md:13` | 2026-11-28 (`1371e26`) |
| Coverage rule | Verbatim, full text below | `docs/metrics.md:28-30` | 2026-11-29 (`b145e3e`) |
| "Nothing is inferred from free text, by regex or by a model." | Verbatim | `docs/decisions/2026-12-06-intervention-causes.md:18-19` | 2026-12-06 (`4ff38e0`) |
| "a wrong code is worse than an honest `unknown`" | Verbatim; the sentence continues | same file, line 22 | 2026-12-06 |

Full current texts:

- `docs/metrics.md:28-30`: "**Coverage.** Every rate, median, and P90 is printed with `n of m`: `m` samples should have a value and `n` have one. A sample whose input was not recorded is left out of the value and stays in `m`. Nothing is filled in. With no sample the value is `n/a` (`null` in JSON), never 0."
- `docs/completion.md:13-16`: "**A threshold is never invented.** Each one is exactly one of: an absolute that ticket 0295's own outcome states (the user's stated outcome, not a measurement); a first reading from recorded data, labelled as such with its source; or the literal "to be set from the first baseline". A first reading describes where `orch` was on its date. It is not a target."
- `docs/completion.md:3-5`: "It was written before any instrumentation existed (ticket 0295), so that the roadmap is aimed at outcomes and not at a list of tickets."
- Decision, lines 21-23: "Whatever the evidence does not name is `unknown`. A session leaves `--cause` out when no code plainly fits: a wrong code is worse than an honest `unknown`, because the next ticket counts them."
- `docs/metrics.md:96`: "Nothing is read from free text: whatever the recorded evidence does not name is `unknown`." The same wording is in the header comment of `src/core/intervention.ts:4-5`.
- `docs/metrics.md:3-6`: "It writes nothing, adds no instrumentation, and estimates nothing. `--json` returns the same numbers as the text."
- CLI help, `src/cli/metrics.ts:62-64`: "Rates, medians, and P90s (nearest rank) are over jobs finished in [since, until) and carry "n of m": n samples measured out of m that should have one. A value with no sample prints n/a, never 0."

## C. Formatter and test

**Formatter**, `src/cli/metrics.ts`, lines 108-117 and 126-128 (first commit `b145e3e`, 2026-11-29):

```ts
function dur(ms: number | null): string {
  if (ms === null) return 'n/a';
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  if (ms < 3_600_000) return `${(ms / 60_000).toFixed(1)}m`;
  return `${(ms / 3_600_000).toFixed(1)}h`;
}

const n = String;
const dist = (d: Dist) =>
  `median ${dur(d.medianMs)}, P90 ${dur(d.p90Ms)} (${n(d.n)} of ${n(d.of)})`;
```

```ts
const pct = (r: number | null) => (r === null ? 'n/a' : `${(r * 100).toFixed(1)}%`);
const num = (x: number | null) => (x === null ? 'n/a' : x.toFixed(2));
const cost = (c: Cost) => `${n(c.count)}, ${dur(c.ms)} (${n(c.n)} of ${n(c.of)} timed)`;
```

- **"16 lines" does not match a natural excerpt.** The block above is 12 code lines. Lines 118-124 between the two parts are an unrelated `counts` helper.
- Related helpers bring it to 17 code lines:
  - Lines 289-290: `const per100 = (r: Per100) =>` / `` `${n(r.n)} of ${n(r.of)} (${r.per100 === null ? 'n/a' : r.per100.toFixed(1)})`; ``
  - Lines 150-153: `/** Printed for a null in the queue blocks: nothing recorded says, which is not 0. */`, `const UNKNOWN = 'unknown';`, `const knownDur = (ms: number | null) => (ms === null ? UNKNOWN : dur(ms));`, `const knownNum = (x: number | null) => (x === null ? UNKNOWN : n(x));`
- Say "a dozen lines" or count whatever you actually show.
- The whole design is that `null` is the type of "no sample"; the formatter only refuses to turn `null` into a number.

**Test**, `tests/intervention.test.ts:165-176`, name `'every stop code the controller can record is mapped, left unknown, or not counted'`:

```ts
    for (const code of STOP_CODES) {
      const places = [
        stopCause(code) !== 'unknown',
        UNKNOWN_STOP_CODES.includes(code),
        NOT_COUNTED_STOP_CODES.includes(code),
      ];
      expect(places.filter(Boolean), code).toHaveLength(1);
```

- It also asserts that no table names a code the controller cannot record (lines 187-189).
- Line 92 is a type-level guard: `const STOP_CODE_IS_LITERAL: string extends StopCode ? never : true = true;`.
- The instruction sits beside the list, `src/ops/run.ts:218-223`: "A new code is added here and to one of the three tables of `core/intervention.ts` (`tests/intervention.test.ts` fails until it is)."
- **The test is about controller stop codes, not cause codes.** By the test's restated table there are 46 stop codes: 36 mapped, 9 deliberately unknown, 1 not counted.
- For cause codes, the guard is `expect(CAUSES).toHaveLength(24)` (line 112) plus `as const satisfies Record<string, InterventionClass>` (`src/core/intervention.ts:47`).
- I did not run the test suite (read-only).

## D. The closed list

Source: `src/core/intervention.ts:11-49`; documented at `docs/metrics.md:90-131`. **24 codes and 6 classes are confirmed**, asserted by `tests/intervention.test.ts:103-112`.

| Class | Codes | Count |
| --- | --- | --- |
| `inherently-human` | `acceptance-item`, `policy-authorization`, `product-decision`, `outward-action`, `manual-exercise`, `merge-authorization`, `ticket-finish` | 7 |
| `recoverable` | `review-budget`, `ci-repair-budget`, `scope-gap`, `recovery-budget`, `spec-challenge-budget`, `ci-not-reported`, `merge-conflict`, `dependency-wait`, `orch-rebuilt` | 9 |
| `unnecessary` | none | 0 |
| `system-defect` | `orch-defect` | 1 |
| `external` | `github`, `ci-provider`, `claude-service`, `claude-login`, `environment`, `outside-change` | 6 |
| `unknown` | `unknown` | 1 |

- **Six classes, but only five hold a code.** Line 21: "`unnecessary` has no code yet: no rule identifies it."
- **History:** the 2026-12-06 commit had 22 codes (`toHaveLength(22)`); 24 since 2026-12-08 (`c94e991`, ticket 0417).
- **`unknown` is the default of every lookup,** line 51-52: `const look = (table, key) => (... Object.hasOwn(table, key) ? table[key] : undefined) ?? 'unknown';`
- `UNKNOWN_STOP_CODES` (lines 130-140) lists the stop codes left unknown on purpose.
- A free-text reason is matched exactly against four constants. The one prefix match is `recovery retries exhausted: `, which orch itself writes.
- The test checks that a sentence containing a constant reason still maps to `unknown` (lines 135-145).
- **One cause per what:** per intervention (the output calls it an incident), not per stop. A `job.blocked`, the `runner.stopped` after it, and the `job.resumed` that answers it are one incident.
  - `docs/metrics.md:92-93`: "gives each intervention one cause code from a closed set and that code's class".
  - Decision line 7: "every intervention now gets one cause code and that code's class".
  - In code, `Intervention.cause: Cause` is a single field (line 192), set once in `open()` (lines 287-300).
- A job can have several incidents. The older "interventions (jobs per cause)" line is a different, overlapping count ("a job may have several").

## E. Real output lines (2026-12-21, `orch metrics`, whole history)

Repository names are removed. Incident-by-cause lines carry `repos ...` fragments and free-text choices, so do not paste those.

```
Unattended completion: 335 of 419 (80.0%)
Creation to merge: median 1.4h, P90 9.2h (433 of 469)
  duration: median 3.6m, P90 14.6m (1297 of 1298)
Dependency wait (job):    median 3.5h, P90 10.9h (10 of 11)
  reused: not recorded (0 covered)
  flaky by rule: passed-on-rerun 51, unchanged-file 50 (1191 of 1298 runs recorded since flags began)
  lost work: 0.0s (20 of 25 known); duplicated jobs: 0 (20 of 25 known); most commands to continue: 2
  idle in queue waits: unknown, with an eligible ticket unknown (0 of 0 waits covered)
Child wait: median 0.0s, P90 0.0s (472 of 928)
  3: 0 of 0 merged; shared files 0 of 0 (n/a), unreadable 0; conflicts 0, material merges 0, repeated stages 0
  other-repo 3: n/a
Build split (383 of 702 build visits): agent 224.5h, verification 38.7h, waiting for verification 7.1h
Verification failure by company (170 of 1298 runs with other children's repositories recorded; the rest not recorded):
  re-verification after a base move: 420, 40.7h (420 of 422 timed); local runs skipped after a clean base merge: 0
  0.075 (1.8h): median 1.0h, P70 1.8h (75 of 75), 53 within the estimate
```

**Differences from the outline:**

| Outline | Today |
| --- | --- |
| `Creation to merge: median 1.5h, P90 9.2h (431 of 467)` | `median 1.4h, P90 9.2h (433 of 469)` |
| `reused: not recorded (0 covered)` | unchanged |
| `lost work: 0.0s (20 of 25 known)` | unchanged |
| 1.8 h row, 51 of 73 | 53 of 75 |

**Good pairings:**

- `shared files 0 of 0 (n/a)` is `n/a` with no sample.
- `Child wait: median 0.0s ... (472 of 928)` is a real measured zero with partial coverage.
- `lost work: 0.0s (20 of 25 known)` is zero where known, with five unknown. An interruption row with nothing recorded prints `lost unknown, duplicated unknown`.
- `Dependency wait (job) ... (10 of 11)`: the 11th is in `m` and left out of the value.

**Counted versus derived: the output does not mark it per line.**

- The marking is the `kind` column of the tables in `docs/metrics.md` (`exact`, `derived from wall-clock gaps`, `measured by orch`, `not recorded`, `not timed`), defined at lines 35-37.
- The one place the text itself says it is `Unfinished jobs at <instant> (derived)` under `--until` (`src/cli/metrics.ts:412`; today, without `--until`, it prints `Unfinished jobs now: 3`).
- The post should say "the docs say which", not "each line says which".

## F. Cohort by finish time

- **The rule,** `docs/metrics.md:20-24` (2026-11-29): "**Cohort.** Every metric except the unfinished count is computed over finished jobs (`completed` or `cancelled`) matching the filters. With `--since` or `--until`, a job is in the cohort when its finish time is in `[since, until)`. The finish time is the job's `completedAt`, else its newest `job.completed` or `job.cancelled` event. A job is counted with all its events, also those outside the range, so a rate and its denominator always describe the same jobs."
- **The code,** `src/ops/metrics.ts:1632-1637`: `return (since === null || t >= since) && (until === null || t < until);` with `t = finishedAt(...)`.
  - The window is half-open.
  - A date is UTC midnight.
  - A finished job with no recorded finish time is in the whole history only.
  - `since >= until` is a usage error.
- **The exception:** the unfinished count is a point in time, so `--since` does not apply. With `--until` it is replayed from events.
- **The example,** `docs/metrics.md:331-338`: "Checked read-only on a copy of the database on 2026-11-28: `orch metrics --until 2026-11-29T02:15:00Z` reports the unattended completion rate as **130 of 155** (83.9%). The cut-off matters: the same copy without `--until` reads 133 of 161, because six more controller-run jobs finished after it."
  - The rate is unattended completion.
  - The cut-off is 2026-11-29T02:15:00Z.
  - 133 of 161 is 82.6% (my arithmetic).
- **Reproduction:** the first half reproduces exactly today (`Unattended completion: 130 of 155 (83.9%)`). The "133 of 161" half was a reading of a database copy at that moment and cannot be reproduced; today without `--until` it is 335 of 419.
- **Why not start time: not found in the repo's own words.** The only stated reason is the clause "so a rate and its denominator always describe the same jobs". The argument is yours to make: a start-time cohort includes jobs with no outcome yet, so they are either dropped (the cohort changes as they finish) or counted as failures.
- **A caveat the docs do state** (lines 392-411): session values are windowed by run overlap, not job finish. Under `--type` or `--mode` "the delivered rate puts a narrowed numerator over unfiltered active hours", and the output prints `(active hours unfiltered)`.

## G. Effort calibration

Source: `docs/decisions/2026-12-04-effort-calibration.md`, commit `15088dc`, 2026-12-04, ticket 0358.

| Outline claim | Verdict |
| --- | --- |
| 193 completed jobs | Verbatim: "Measured on 193 completed jobs since 2026-11-25". The decision's own table rows sum to **189**. The four missing are unexplained. |
| Median estimate 11x actual | Verbatim: "the median estimate was 11 times the actual time, 89% of tickets were estimated at twice the actual or more, and 3% took longer than estimated." |
| Stored as 24 hours | Verbatim: "A ticket filed without `--effort` was stored as `1` (24 hours)". |
| 77 of the 193 | Table row `24 | 77 | 1.1 h | 1.6 h`; "Agent and `/factory` follow-up filings never pass `--effort`, which is the 77 jobs at 24 hours." |
| Default now 1.8 h | `src/core/tickets.ts:162`: `export const DEFAULT_EFFORT = 0.075;`, applied at `src/storage/tickets.ts:381`. "about the P70 of actual time across the table". |
| Aim of 7 in 10 | `docs/tickets.md:299` (written 2026-11-22, before the calibration): "An estimate aims at 70% confidence: about 7 of 10 tickets should finish within theirs." Also `docs/metrics.md:645`: "7 of 10 is the aim". |
| 51 of 73 | **Stale and mis-framed.** |

**Why the 51-of-73 sentence is wrong as written:**

- Today's line is `0.075 (1.8h): median 1.0h, P70 1.8h (75 of 75), 53 within the estimate` (53 of 75 is 70.7%).
- That row is whole history and covers every merged ticket job whose ticket is currently at 0.075. It includes the jobs measured before the change (7 in the decision table) and tickets a person set to 0.075 on purpose.
- It is not "jobs filed at the new default since the change".
- The closest honest cut is `orch metrics --since 2026-12-05`: `0.075 (1.8h): median 1.3h, P70 2.0h (66 of 66), 45 within the estimate` (68.2%).
- Either number sits within a job or two of 7 in 10, so do not write "meets" or "misses". State the count and the aim.
- The old default's leftovers are still visible: `1 (24h): median 1.2h, P70 1.7h (84 of 90), 84 within the estimate`.

**Other quotable lines from the decision:**

- "Calibration is a report, not an argument."
- "No code rewrites a stored effort".
- "The cutoff is `--since`, never built in."

**Caveats the docs state** (`docs/metrics.md:647-651`):

- One sample per merged job, and earlier cancelled jobs of the ticket are not summed.
- The effort is the ticket's current value, so a re-estimate after the work distorts its row.
- "Within" is counted over `n` measured, not `m`.

## H. The 17.94 of 27.88 hours

Source: `docs/rework-report.md:107-116`, a frozen snapshot with cut-off 2026-12-12T15:00:00Z (commit `e531d04`, 2026-12-12, ticket 0459).

Verbatim, with the job id and ticket number generalized:

> "**Hours are dominated by a few long visits.** ... One job ... (second repository), holds 17.94 h of `review:accessibility`'s 27.88 h in three visits: after the send-back its build visit lasted 5.96 h, in which 18 controller sessions each exited with code 1, and its simplify visit 11.95 h, of which 11.4 h the job waited on [another ticket] (`job.waiting`) after two verification runs failed. That is waiting, not work. Without that job the cause has 77 visits and 9.94 h and would rank sixth by hours ... By count it is fifth as printed."

- At that cut-off the cause was 80 visits, 27.88 h, 18.4% of repeat hours, first by hours.
- The live line is now `review:accessibility: 90, 29.2h (90 of 90 timed)`. Cite the snapshot figures as of 2026-12-12.
- Line 246 of the report: "17.94 of the 27.88 hours are one job's waiting" is looser than lines 110-113. Use the precise version: 11.4 h parked, inside an 11.95 h visit, inside the job's 17.94 h.

**What "derived from wall-clock gaps" means,** `docs/metrics.md:35-37`: "**Exact** means the value is a count of recorded rows or events. **Derived from wall-clock gaps** means it is the difference between two recorded timestamps, so it includes any time the machine was off, a session was waiting for a limit, or nobody was working."

- **Derived:** creation to merge, stage time, CI wait, integration and verification durations, dependency wait, active hours, child time, repeat-visit hours, lost work, effort actuals.
- **Exact:** the counts.
- **A third kind, "measured by orch":** child wait and verification wait, which orch times itself.
- **Also stated:** "Lost work is an upper bound" (line 600), and active hours "can overstate".

## I. Corrections, terminology, caveats

1. **"One cause per stop" should be "one cause per intervention (incident)".** Several events link into one incident.
2. **"A test fails when a new code is not placed"** is true for controller stop codes. Say "stop code", or mention the length assertion for cause codes.
3. **"24 codes in six classes"** is true, but one class is deliberately empty and `unknown` is both a code and a class.
4. **"Never 0" has documented exceptions:**
   - The `unnecessary` class prints a zero count though nothing can be assigned to it.
   - `docs/metrics.md:629`: "The rates read 0 until causes are recorded" (corrective rates).
   - The queue blocks print `unknown`, not `n/a`, for null (lines 489-491, 557-558: "`null` in JSON and `unknown` in the text, never 0").
   - So the text output has two words for "no evidence".
5. **Docs versus code:**
   - `docs/metrics.md:109` lists stop codes `not-authorized`, `workflow-changed` for `merge-authorization`; the code also maps `human-review-required` (`src/core/intervention.ts:90`).
   - The 2026-12-06 decision still gives `ticket-open` as an example of `unknown`; since 2026-12-08 it maps to `ticket-finish`.
   - The decision says "no surface reads it yet"; `orch metrics` and the dashboard now do.
6. **The 193 versus 189 discrepancy** in the decision record (section G).
7. **Post numbering:** the roadmap file calls this post 5; the series order is 6.
8. **Terminology:**
   - cohort: finished jobs, `completed` or `cancelled`
   - controller-run job
   - incident or intervention
   - cause code, class, stop code
   - coverage: `n of m`, `covered`, `known`, `timed`
   - exact, derived from wall-clock gaps, measured by orch
   - first reading, baseline, threshold: "A first reading ... is not a target"
   - P90 nearest-rank: "It is always a recorded value"
9. **`source: cli` "never proves a person acted"** (`docs/metrics.md:445-446`), and "an actor other than the controller" includes another Claude session. Useful if the post touches who intervened.
10. **Do not paste raw output.** Incident lines, run lines and ready-ticket lines carry repository names and long free-text reasons.
11. **Results risk:** the 80.0% line, the 84% threshold and "53 of 75 against 7 in 10" all invite a met-or-missed reading. Use them only as specimens of form.

## J. Proposed visuals

**1. Annotated metrics line (conceptual).**

- Specimen: `Dependency wait (job):    median 3.5h, P90 10.9h (10 of 11)`.
- Callouts, left to right:
  - metric name
  - value (median, a clock gap)
  - P90 (nearest rank, a recorded value)
  - `n` = 10 samples that have a value
  - `m` = 11 that should
  - the missing one stays in `m` and out of the value
- Beneath it, three contrast lines:
  - `shared files 0 of 0 (n/a)`: no sample
  - `Child wait: median 0.0s, P90 0.0s (472 of 928)`: a measured zero
  - `reused: not recorded (0 covered)`: never recorded
- Caveat: values are as of 2026-12-21.

**2. Cohort cut-off timeline (conceptual with real counts).**

- Horizontal time axis with a vertical cut-off at 2026-11-29T02:15Z.
- Jobs are bars from created to finished.
- Bars finishing before the line are the cohort: 155 controller-run, 130 unattended.
- Six bars finish after the line and join only without `--until`: 161, 133.
- At least one bar starts before and finishes after the line. It is excluded whole, with all its events.
- Individual bars are schematic; only the four counts and the cut-off are data.
- Label: half-open `[since, until)`.
- Caveat: the 133 of 161 reading is from a database copy on 2026-11-28 and is recorded in the docs, not reproducible.

**3. Six classes and their codes (conceptual).**

- Six columns in code order: inherently-human (7), recoverable (9), unnecessary (0, drawn as an empty outlined box captioned "no rule identifies one"), system-defect (1), external (6), unknown (1).
- All 24 names are in section D.
- A funnel arrow: "anything the evidence does not name" goes to `unknown`.
- Do not add incident counts; that would be a results claim.

**4. Estimate versus actual, before the change (quantitative).**

- Data: the decision table (2026-12-04, jobs since 2026-11-25). All values in hours.

| Estimate | n | Actual median | Actual P70 |
| --- | --- | --- | --- |
| 1.2 | 5 | 0.5 | 0.5 |
| 1.8 | 7 | 0.4 | 0.8 |
| 2.4 | 19 | 1.2 | 1.3 |
| 3.6 | 10 | 1.6 | 1.7 |
| 6 | 23 | 1.7 | 1.8 |
| 12 | 27 | 1.3 | 2.3 |
| 24 | 77 | 1.1 | 1.6 |
| 48 | 21 | 1.5 | 1.8 |

- Form: log-scale estimate on x, actual on y, with a y = x diagonal. Actuals sit flat at 1 to 2 h while estimates span 1.2 to 48 h.
- Highlight the 24 h row (n = 77, the default).
- Caveat: rows sum to 189, not the stated 193.
- "After" is one annotation, not a second chart: default moved to 1.8 h; the row today is `53 within the estimate` of 75 (whole history), or 45 of 66 for jobs finished since 2026-12-05; aim "about 7 of 10".
- Semantics: actual is job `startedAt` to `completedAt`, wall clock, one sample per merged ticket job.

## Commands run (all read-only, in the orch checkout)

```
orch metrics
orch metrics --help
orch metrics --until 2026-11-29T02:15:00Z
orch metrics --since 2026-11-29T02:15:00Z --until 2026-11-29T22:30:00Z
orch metrics --since 2026-12-05
orch ticket show 0295        (and --json for createdAt)
git log --diff-filter=A --date=iso-strict -- <the files above>
git blame -L <ranges> docs/metrics.md docs/completion.md docs/tickets.md
git log -S"toHaveLength(24)" -- tests/intervention.test.ts
git show 4ff38e0:tests/intervention.test.ts
git grep for each quoted phrase
```

## Blog-side spot check (2026-12-21)

Re-read directly in the orch checkout and found as quoted above: the formatter (`src/cli/metrics.ts:108-128`), the Cohort, Coverage and Exact/Derived rules (`docs/metrics.md`), the 130 of 155 example, the class and cause tables (`src/core/intervention.ts`), the stop-code test, the effort decision's table and Cause paragraph, the two intervention-cause sentences, the 7 of 10 aim (`docs/tickets.md`), the long-visits paragraph of `docs/rework-report.md`, and `docs/completion.md:3-5,13`. Not re-run by the blog side: `orch metrics` itself and `orch ticket show 0295`.

## Validation pass on the finished draft (2026-12-21)

Run read-only in the orch checkout at `8e49be1`. Every quote, date and frozen number in the draft was confirmed. Corrections applied to the post:

- **Dependency wait counts waits, not jobs.** The denominator is `job.waiting` events, one sample per event (`src/ops/metrics.ts:821-828`), so a job that waited twice counts twice. A sample is null when the awaited ticket has no `ticket.completed` at or after the wait began. The post now says "eleven times, a job stopped to wait", and the figure summary says "eleven waits".
- **The lead line is a dated reading.** `Dependency wait (job)` read `(10 of 11)` in the brief's run and `median 3.4h, P90 10.9h (11 of 12)` a few hours later. The post now dates the line December 21. The coverage figure is correct for 10 of 11: median between the 5th and 6th, P90 the 9th (`ceil(0.9 n)`, nearest rank).
- **Child wait line.** The draft had `(474 of 930)`, which matched neither the brief's run nor a later one. It is back to the brief's `(472 of 928)` so the block is one run's output.
- **An intervention is an incident, and it has a third root.** A non-controller action linked to nothing (resume, cancel, merge, policy acceptance, reopen) is an intervention of its own (`src/core/intervention.ts:323-326`), and a job can have several. The post's definition now reads "one occasion when a job needed something the controller couldn't supply" and adds "a step somebody took by hand".
- **The 1.8 h row.** It covers the ticket's current effort over the whole history. "The seven jobs in the chart" was an inference (a later re-estimate moves a job between rows); `orch metrics --until 2026-12-05` shows nine jobs in that row before the change. The post now says "jobs that finished before the default changed". The row also holds tickets re-estimated down from the old default.
- **Formatter excerpt.** Lines are verbatim (`src/cli/metrics.ts:108-117`, `126-128`); an unrelated seven-line `counts` helper sits between them, now marked with `// ...`. `Dist` requires `n` and `of`, but one median elsewhere in the report (the untaken-spans line) is printed without `dist`, so the closing sentence is now about medians printed through `dist`.
- **24 cause codes** is hedged "at last count" (22 until 2026-12-08).

Left as written then, and true (reworded in the follow-up below): "36 completed jobs have no recorded merge time" (the numerator is jobs with a verified `pr.merged` event, with no fallback to `completedAt`, so some of the 36 may be unmerged, not unrecorded). Values that moved during the day and are dated December 21 in the post: `Creation to merge` (later `1.5h ... 437 of 473`, still a gap of 36) and the 1.8 h row (later `78 of 78`, 55 within).

## Follow-up edits (2026-12-22)

Author decisions applied after review; no new facts.

- The first specimen line is now glossed as "some completed jobs have no merge on record, and they stay in the denominator" (was "36 completed jobs have no recorded merge time"). The numerator is jobs with a verified merge event, so "no merge on record" covers both unmerged and unrecorded.
- Fewer numbers in running prose: the 80 visits, the 11.4 parked hours (now "most of them"; 11.4 of 17.94), the 20 and five beside the lost-work line, and "24" cause codes (now "about two dozen") are no longer stated. Output lines in code blocks are unchanged.
- The three figures were redrawn 400 wide for phones with the same data. The coverage figure breaks the output line after the metric name.
