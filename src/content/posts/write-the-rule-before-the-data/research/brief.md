# Domain brief: "Write the rule before the data" (orch)

Read at the orch repository, HEAD `8e49be1` (2026-12-17) and live `orch metrics` run 2026-12-21. Nothing was modified. "Second repository" stands in for any repository other than orch throughout.

## 0. Corrections to the outline (fix these first)

1. **Failure by load, first bucket is stale.** Today it is `61 of 628 (9.7%)`, not 61 of 626. The other two buckets match (8 of 48, 17 of 52).
2. **"<0.5" is not "idle".** It means under 50% of logical CPUs busy in a one-second sample. Write "below half busy" or "quiet".
3. **0.50% is not "28.9 min against 85.33 h agent time".** The denominator is execution + wait + agent: 11.40 h + 28.9 min + 85.33 h = 97.21 h. Against agent time alone it would be 0.56%. Coverage is 81 of 116 build visits; the P90 covers 177 of 244 runs.
4. **"Which is why verification runs one at a time" is the wrong causal direction.** The lock dates from 2026-11-16 and load was first recorded 2026-11-29. The data also cannot show what the lock prevents (details in section 5).
5. **The pooled 9.7% to 32.7% is partly a repository-mix effect.** The second repository fails 25% of runs even when quiet and is over-represented in the busy bucket. Per-repository numbers are in section 5.
6. **The 0.50% is a frozen snapshot (cut-off 2026-12-04).** Whole history today is 2.6% with P90 1.5 min. Both are still under the reopening thresholds (5%, 5 min).
7. **The minimum-sample and "not shown" rule is not in code.** `orch metrics` prints counts and `n/a`; a person applies the 20 and the 3 by hand in reports. Do not write that the tool enforces it.
8. **The lock's reopening conditions were written with the lock report, after its data.** They are a rule for the next round. Only Rule 1 and the 12-10 rule are "before the data" for the experiment they judge.
9. **"Three days" is calendar days.** Elapsed time from rule commit to decision commit is 2 days 17 hours.
10. **The starting material's `other-repo: n/a` is stale.** That group now has 1 verification run and 3 jobs (2 tickets); it is still far below 20.

Nothing in the repo contradicts dropping the listed claims. Live data reinforces dropping "the factory got faster" (section 8).

## 1. The strongest story

The spine is the **+48% that was refused**. The rule was committed 24 hours before the first run in the new mode. It contained the sentence "No gain is predicted here." The primary measure then rose from 0.50 to 0.74, and the rule returned "negative, provisional" because four counter-measures moved the wrong way by 1 to 3 events each.

Three things are worth emphasizing:

- **The rule worked and was also too twitchy, and the author said so in writing.** On 12-10 the record states "The rule let one to three events decide", and derives the new band from that failure: "the 3 is the size of the differences that decided it". The honest lesson is that a first judging rule will have a flaw, and the fix is a better rule written before the next data.
- **The second rule mostly produces "nothing is judged".** Its required comparison group is still nearly empty. A good rule's most common output is "not yet".
- **The lock finding is the cheapest transferable move.** Before loosening a safety, measure what it costs. It cost 0.50%, so the question closed itself.

Section 6 (load) is the weakest. It is an association, concentrated in one Playwright check of a second repository at the time of the report, measured with the lock already on. Keep it short and hedged.

## 2. Verification of the outline's numbers and quotes

| Outline claim | Status |
| --- | --- |
| "A gain that costs assurance or code quality is not a gain." | Exact. Unchanged since the first commit of the record (bold in source). |
| "No gain is predicted here." | Exact. |
| 0.74 over 25 jobs / 33.66 h against 0.50 over 27 jobs / 53.82 h | Exact (report: "0.74 (25 of 25, 33.66 h)", "0.50 (27 of 27, 53.82 h)"). 25/33.66 = 0.743; 27/53.82 = 0.502. Frozen snapshot. |
| +48% | Correct (0.74/0.50 = 1.48). The figure appears in the 12-10 record, not in the report. |
| "controller-active hour" | The rule's wording. The report and metrics say "active hour". |
| Lock: 28.9 min, 85.33 h, 0.50%, median 0 s, P90 63.5 s | All exact, with the denominator caveat in section 0. Frozen. |
| "minimum sample 20 per group" | Correct, but two different units: 20 merged deliveries per compared group at the same number of live children, and 20 verification runs per load group. |
| "a difference of 3 events or fewer reads "not shown", never "worse"" | Exact (source bolds **"not shown"**). |
| "Below the minimum nothing is judged." | Exact. |
| "Meeting them reopens the question; it does not decide it." | Exact (12-05 record). |
| Failure by load 61 of 626 / 8 of 48 / 17 of 52 | First bucket is now 61 of 628. Live and moving. |
| "affected tests" 287 of 338, about 70 min against about 13 | 287 of 338 is exact in `docs/decisions/2026-12-14-orch-runs-reviews-before-ci.md` (the same record also says "about 290 of 338"). "about 70 minutes on this machine (GitHub's sharded CI runs the whole suite in about 13)" comes from the starting report's quote of that record; I only re-read the 287 line this pass. |

**Today's `orch metrics` lines (whole history, 2026-12-21, no repository names in them):**

```text
Verification runs: 1298, 170 failed
Build split (383 of 702 build visits): agent 224.5h, verification 38.7h, waiting for verification 7.1h
Verification wait: median 0.0s, P90 1.5m (727 of 1290)
Failure by load (728 of 1298 runs with a load): <0.5 61 of 628 (9.7%), 0.5-0.8 8 of 48 (16.7%), >=0.8 17 of 52 (32.7%)
```

- **Frozen** (one-time snapshots, stated as such in the reports): everything in `docs/ci-overlap-report.md` (cut-off 2026-12-05T18:00Z) and `docs/verification-lock-report.md` (cut-off 2026-12-04T00:00Z).
- **Live and moving:** every `orch metrics` line above. Date them "as of 2026-12-21".

## 3. Verbatim text

### 3a. Fifth fit criterion
`docs/decisions/2026-11-28-fifth-fit-criterion-throughput.md`, title "A fifth fit criterion: more verified work per unit of elapsed time". Committed 2026-11-28 19:11 PST (`c9c1a1c`).

> 5. **Delivers more**: more useful, verified work reaches the base branch per unit of elapsed time.
>
> It is about throughput and latency. It is not about tokens or model cost: spending more agent effort for better code or a shorter time to merge is acceptable. A feature still has to meet at least one criterion without disproportionately weakening the others, and the other limits stand: no daemon, no server, no gate-skipping flag.

> **Why.** The first four criteria say nothing about how long delivery takes, so a change whose only benefit was elapsed time had no criterion to pass. Measured on 2026-11-28 over 142 controller-run jobs that merged without a person, the median time from job creation to merge was 59 minutes and the 90th percentile 131 minutes, with one ticket at a time per repository. Whether that can be shortened without weakening a gate is now a legitimate question to ask of a feature.

> **How to apply.** A throughput claim needs a measurement, before and after, from recorded events (`orch`'s own metrics once they exist), not an expectation. A feature that is faster only because a gate runs less often, or on weaker evidence, fails the test.

The companion record of the same commit, `docs/decisions/2026-11-28-parallel-tickets-within-a-repository-reopened.md`, already carries the rule's core sentence:

> It is not a bound on what concurrency can gain, in either direction: the measure is verified tickets delivered per active factory hour, counted together with the added integration work, repeated verification, discarded work, and interventions, and a gain that costs assurance or code quality is not a gain.

It also says "1. Measure first. Stage time, verification wait, CI wait, and controller idle time become first-class metrics before any concurrency lands." So the principle dates from 11-28 and the operational rule from 12-02.

### 3b. Rule 1, "How a gain is judged", in full
`docs/decisions/2026-12-02-ci-overlap-first-concurrent-mode.md`, heading "## How a gain is judged".

> Ticket 0291 compares runs with 1 job in flight against runs with 2, per repository, over comparable periods of real backlog work. The measure is **verified tickets delivered per controller-active hour**. Counted against it, from the same `orch metrics` output:
>
> | measure | `orch metrics` value | orch, this period |
> | --- | --- | --- |
> | Added base integration | Cost: base integration; Integrations by outcome | 20 (19 merged, 1 conflict) |
> | Re-verification | Cost: re-verification | 19, 58.4 min |
> | Repeated work | Cost: repeat visits | 40 visits, 4.6 h |
> | Discarded work | Cost: discarded work | 0 jobs |
> | Interventions | Unattended completion; Interventions by cause and by source | 18 of 20 unattended; 5 events |
> | Verification failure rate | Verification runs, failed; Flaky by rule; Failure by load | 2 of 57 failed, 1 flaky |
> | Corrective-ticket rate | Corrective tickets per 100 merged jobs | 0 of 20 confirmed or inferred |
>
> Also reported, because the mode can move them: time to merge (median and P90), base reopens by kind (ticket 0287), the time a job waited for the child slot (tickets 0351 and 0352), and the overlap record of ticket 0290.
>
> Rules for the comparison:
>
> - **A gain that costs assurance or code quality is not a gain.** More tickets per hour with a worse verification failure rate, more interventions, or more corrective tickets is a negative result, and the report says so.
> - **The 17% CI share is not a bound, in either direction.** It says where idle time is. The gain can be smaller: the mode uses only delivery CI waits, a job may wait for the child slot, and overlap adds base integrations, reopens, and repeated CI. It can be larger than the share suggests only if measured so. The 21% of controller time without a child is not a bound either, for the reason given above.
> - **No gain is predicted here.** This record states a baseline and a method. Whether the mode delivers more is not known until ticket 0291 measures it; the corrective-ticket rate reads 0 partly because few causes are recorded yet, so it is a weak signal until more are.

Baseline that day (same record, "## Baseline"): "Read on 2026-12-02 from the live store, read-only. Period: from the first controller session log entry (2026-11-29T17:51:18Z, where coverage of active hours starts) to 2026-12-03T03:00:00Z."

| value | orch |
| --- | --- |
| Verified tickets delivered per active hour | 0.47 (20 covered, 42.48 h) |
| Time to merge | median 1.8 h, P90 5.7 h (20 of 20) |
| Controller time with no child running | 8.89 h of 42.48 h (20.9%), 4 runs |
| `ci` visits, repeats | 48, 8 |

Edit history of this record:
- The three rule bullets and the measure sentence are unchanged since the first commit (`13e1bcb`, 2026-12-02 19:28 PST).
- Two tidy-up commits followed within 30 minutes.
- Notes were appended on 12-03 and 12-05.
- A 12-13 cleanup (`c737b06`) removed the second repository's columns and name from the tables.

The rule has no minimum sample and no "not shown" band. That is the gap the 12-10 rule fills.

### 3c. 2026-12-05 decision
`docs/decisions/2026-12-05-ci-overlap-stays-opt-in.md`, title "CI overlap stays opt-in; no second Claude child yet".

> **Default for `maxJobsInFlight`: 1.** Unchanged in code and documentation.
>
> **CI overlap: stays opt-in, not removed.** The throughput gain is not accepted, because assurance and quality measures worsened (report, Result of Part 1), so by the rule of 2026-12-02-ci-overlap-first-concurrent-mode the result is negative. It is provisional, on 25 to 27 jobs per view. Removal would discard a mode that broke no invariant in its use; a person may keep a repository at 2 and the records keep measuring it.

(The markdown links are stripped from that quote; the words are exact.)

Heading "## What would reopen the two-builder question":

> All checkable from `orch metrics` and the slot's `sessions.jsonl`, over at least 20 merged setting-2 jobs finished after 2026-12-05T18:00Z (`--since 2026-12-05T18:00:00Z --max-in-flight 2`):
>
> 1. **The CI-overlap gain is accepted:** against setting 1 over the same kind of window, none of corrective tickets confirmed or inferred per 100, unattended completion, verification `failed` and `flaky`, and jobs with a blocking finding is worse, while delivered per active hour is higher.
> 2. **The child slot is the limit:** `sessions.rows[].noChildMs` below 10% of `activeMs`, a `childWait` P90 above 15 minutes, and most closed runs ending for a reason other than "no ready ticket is left".
> 3. **Overlap rarely repeats work:** at least 20 `job.overlap` records at setting 2, with repeated stages in at most 1 in 5 and no conflict.
> 4. **Room under usage limits:** `wait` lines of kind `limit` or `rate` cover at least 40 active hours and total under 5% of them.
> 5. **Verification under a second child:** a design for two children states how verification reliability is measured beside one in this repository, given the 0283 figures (another repository failed 31 of 102 runs overlapped by a child).
>
> Meeting them reopens the question; it does not decide it. Two children would also need the scenario harness and crash tests to cover them before any code runs one, and changes to `CLAUDE.md`, which says one Claude child per controller.

**Scope warning.** These conditions reopen the two-builder question (a second Claude child). They are not conditions for making CI overlap the default. The "Meeting them reopens" line belongs to that list. The record now also carries a header "Superseded in part" and a 12-10 note saying these conditions "no longer gate its design".

The report's own statement of the result (`docs/ci-overlap-report.md`, "### Result of Part 1"):

> **The throughput gain is not accepted:** delivered per active hour rose from 0.50 (S1w) to 0.74 (S2), but against the comparable window the corrective-ticket rate (0 of 27 to 3 of 25), unattended completion (25 of 27 to 22 of 26), the verification failure rate (2 of 73 to 3 of 68, flaky 1 to 3), and jobs with any blocking finding (4 of 27 to 7 of 25) worsened. Intervention events per job (0.19 to 0.04), blocking findings per job (0.59 to 0.52), and time to merge improved. Every one of these differences is a few events on samples of 25 to 27, the corrective rate is blame inference, and the mix, builds, and models moved too, so the result is _provisional_; against the full S1 baseline the failure rate is lower (5.2%) and unattended completion equal (84.0%), while correctives (3.7) and blocking findings (0.29) are still worse.

### 3d. 2026-12-03 lock decision
`docs/decisions/2026-12-03-verification-lock-stays-strict.md`, title "The verification lock stays strict one-at-a-time".

> **Decision.** Option 1 of the three: keep strict serialisation. One `orch verify` runs at a time per installation, as now. No exclusive window (option 2) and no class of checks that may overlap (option 3).
>
> **Why not option 3 (let a class of checks overlap).** The lock costs almost nothing: wait P90 63.5 s (177 of 244) and 0.50% of build time (81 of 116 build visits); overlap would trade that for a cost the data cannot show.
>
> **Why not option 2 (no Claude child during a heavy check).** Runs that overlapped another live Claude child failed 31 of 102 against 5 of 74, almost all in one end-to-end check of a second repository, but the buildable form ("do not launch a child while a heavy check runs") could not have reached them.

Heading "## What would reopen this", in full:

> Any one of these, over a window of at least 100 verification runs with wait and load recorded:
>
> - Over all repositories (`orch metrics --json` with no `--repo`, since the lock is one per installation): `verificationWait.p90Ms` above 300000 (5 minutes), or `buildSplit.waitMs` above 5% of `executionMs + waitMs + agentMs`: the lock then costs enough to weigh option 3. A single repository's row does not count (Lock wait says why).
> - `orch metrics --repo <r>` "Failure by load" with at least 30 runs at `>=0.8` in each of two repositories, and in both a `>=0.8` failure rate at least twice the `<0.5` rate: the load association is then not one repository's.
> - From the report's appendix script: at least 30 runs whose Claude children rose during the run (start `<= 1`, end `>= 2`), making up at least 20% of the runs with start `claudeChildren <= 1`, and failing at least twice as often as the runs with no other child at start or end (start and end `<= 1`): the buildable form of option 2 would then reach the runs that fail. In this report the figures are 6 runs, 6 of 74 (8.1%), failing 2 of 6 against 3 of 68.

The report's inference (`docs/verification-lock-report.md`, "## Inference"):

> **The lock costs almost nothing today.** Wait was 0.50% of build time (0.84% in orch), the median wait was 0, and no run ever had a second waiter. Letting any class of checks overlap (option 3) could buy back at most the 28.9 minutes of wait in 81 build visits, while opening run-over-run overlap whose cost the data cannot show.

**Honesty note.** These reopening conditions were committed together with the report (2026-12-03 19:53 PST). A follow-up commit 78 minutes later (`4fea606`, "scope the wait reopen trigger to all repositories") scoped the P90 trigger to the all-repositories row. orch's own row was already above the threshold at the time (P90 5.06 min against 300 s), and the report says so openly and gives the reason (one lock per installation). What was set before this data was only the sample floor quoted in the report: "at least two weeks or 100 verification runs" (runs met, weeks not: four days).

### 3e. 2026-12-10 rule
`docs/decisions/2026-12-10-same-repository-parallel-is-a-goal.md`, title "Tickets of one repository in parallel, each with its own Claude child: a goal, and how it is judged". Opening: "Ticket 0453. The person's decision of 2026-12-10: "two or more tickets of one repository should run in parallel as well as tickets of separate repositories do."" It "replaces, for this comparison, the judging rule of" the 12-02 record.

Heading "## How a result is judged" (prose in full; the seven-row table that follows maps each measure to existing and missing metrics):

> Same-repository parallel work is compared with cross-repository parallel work **at the same number of live Claude children**, on the costs the shared base causes, and verification failure is compared **at equal load**: a run that ran alone, one beside a child of another repository, and one beside a child of the same repository. It is not compared with serial work, and the whole-group rule of 2026-12-02-ci-overlap-first-concurrent-mode ("a gain that costs assurance or code quality is not a gain", read from the rates of two whole groups) does not decide it.

Table measures, in order: Expected base reopens; Re-verification after a base move; Conflicts and material merges; Repeated stages on overlapped deliveries; Correctives blamed on overlapped jobs; Verification failure at equal load; Delivered work for the children that ran. After the table: "So the comparison is not runnable before ticket 0454."

> **Minimum sample.** A judgement needs at least 20 merged deliveries in each compared group at the same number of live children, and at least 20 verification runs in each load group. Inside such a sample, a difference of 3 events or fewer reads **"not shown"**, never "worse". Below the minimum nothing is judged. The 20 is the threshold the 2026-12-05 record already uses; the 3 is the size of the differences that decided it (1 to 3 events). Both are this record's figures, and the design ticket (0458) may revise them, with its reason, before a result is judged.

("Minimum sample" is a bold paragraph inside "How a result is judged", not its own heading. A 12-12 note confirms the design "does not revise the minimum sample or the "not shown" threshold".)

Heading "## Why the 2026-12-05 result does not block this", in full:

> The 2026-12-05 result does not show that concurrency cost assurance. From ci-overlap-report.md (Result of Part 1, Part 2):
>
> - **Load was that of serial work.** No setting-2 verification run met another Claude child: one child per controller, and no other controller beside it. 3 of 68 runs failed, all flagged `passed-on-rerun`.
> - **The correctives are not on overlapped jobs.** The 3 inferred correctives are on two jobs, neither of which carries a `job.overlap` event.
> - **The interventions are not concurrency causes:** `orch-rebuilt`, `ticket-open`, `needs-human`, and a cancel.
> - **The gain is larger than the mode can explain.** Delivered per active hour rose from 0.50 to 0.74 (+48%), more than reclaiming CI wait can give with CI at 17% of stage time, while ticket mix, orch builds, and builder models all differed between the views. The report marks every difference provisional, on 25 to 27 jobs.
> - **The rule let one to three events decide.** It compares whole-group rates, so differences of one to three events on such samples made the result negative.
> - **Waiting does not meet the reopening conditions.** They ask for at least 20 merged setting-2 jobs finished after the cut-off. Read on 2026-12-10 for ticket 0453, only 5 had finished since.

**How to tell it.** This is the author overruling the direction and replacing the rule, in writing, five days after the rule said no. The new rule changes three things at once:
- the comparison group (same-repository against cross-repository, no longer against serial);
- a sample floor of 20;
- a 3-event band.

The band is explicitly sized from the result it sets aside. A skeptic can call this moving the goalposts. The record's defenses are that the new rule is stricter about sample size, that it "changes no behaviour and permits nothing", and that the default stays 1. It does not say the first verdict was right or wrong; it says the first rule could not tell.

### 3f. 2026-11-16 lock, the reason
`docs/decisions/2026-11-16-verify-runs-one-at-a-time.md`, "**Why.**":

> Parallel factory jobs on one machine ran their verification suites at the same time, and heavy suites under that load fail for reasons that are about the machine, not the code. Running them in turn keeps the evidence about the code. Waiting must not cost the job its owner, hence the renewal. A file lock needs no daemon, keeps the CLI one-shot, and works on every platform.

No numbers are given; it is an observation. Later ties to failure under load:

- `docs/decisions/2026-11-29-verification-wait-and-load.md`: "**Why.** Whether a second worker is worth it depends on how long runs already queue, and whether load goes with failed runs can only be answered from figures recorded at the time." And: "**Evidence only.** No gate, hint, or flake rule reads these figures."
- The first commit of the 12-02 rule had a bullet "**One child stays.** Verification already fails more often on a busy machine in one repository ([second repository]: 10 of 19 runs failed at a load of 0.8 or more, against 20 of 67 below 0.5). That is evidence about load, recorded by `orch metrics`, and one reason the first mode adds no second child." It was trimmed from the record 7 minutes later (`146df35`), so cite it only as history. The load data was used to justify keeping one Claude child, not to justify the lock.
- The 12-03 lock decision keeps the lock on **cost** (0.50%), and says the cost of overlapping runs is something "the data cannot show".

## 4. CI overlap Part 1 table (for the chart)

`docs/ci-overlap-report.md`, "### Part 1: setting 1 against setting 2". **S2** = setting 2 (`maxJobsInFlight` 2). **S1w** = setting 1 in the comparable window from 2026-11-29T17:51:18Z to 2026-12-03T12:47Z ("the comparison base for every judgement"). **S1** = all setting-1 history. One repository (orch), cut-off 2026-12-05T18:00:00Z.

| measure | S2 | S1w | S1 (full) | S2 against S1w |
| --- | --- | --- | --- | --- |
| Delivered per active hour | 0.74 (25 of 25, 33.66 h) | 0.50 (27 of 27, 53.82 h) | n/a (36 of 161 covered) | better (primary) |
| Time to merge, median / P90 | 1.5 h / 3.3 h (25 of 25) | 1.7 h / 5.7 h (27 of 27) | 1.3 h / 3.4 h (161 of 161) | better |
| Base integration | 25, 19.0 s (25 of 25) | 26, 24.8 s (26 of 26) | 144, 2.0 min (144 of 144) | about level |
| Re-verification | 25, 1.3 h (25 of 25) | 25, 1.2 h (25 of 25) | 140, 8.5 h (140 of 140) | about level |
| Repeat visits | 58, 7.5 h (58 of 58) | 54, 6.3 h (54 of 54) | 223, 25.1 h (223 of 223) | slightly more |
| Repeat visits per finished job | 2.23 (58 / 26) | 2.00 (54 / 27) | 1.38 (223 / 162) | slightly more |
| Discarded work | 1 job, 6.2 s | 0 | 1 job, 3.2 s | 1 event |
| Base reopens by kind (script) | expected 4 | none | external (no kind) 1 | 4 more, all the expected kind |
| Unattended completion | 22 of 26 (84.6%) | 25 of 27 (92.6%) | 136 of 162 (84.0%) | **worse** (named in verdict) |
| Intervention events per finished job | 0.04 (1 over 26) | 0.19 (5 over 27) | 0.12 (19 over 162) | better |
| Verification runs failed | 3 of 68 (4.4%) | 2 of 73 (2.7%) | 19 of 362 (5.2%) | **worse** by 1 (named) |
| Flagged flaky | 3 of 68 | 1 of 73 | 15 of 362 | **worse** by 2 (named) |
| Correctives, confirmed or inferred | 3 of 25 (12.0) | 0 of 27 (0.0) | 6 of 161 (3.7) | **worse** by 3 (named) |
| Blocking findings per job (script) | 0.52 (13 over 25 of 26) | 0.59 (16 over 27 of 27) | 0.29 (46 over 160 of 162) | better |
| Jobs with any blocking finding (script) | 7 of 25 | 4 of 27 | 22 of 160 | **worse** by 3 (named) |

The last column is my labeling. The report's verdict names four as worsened (the four marked "named", counting failed and flaky as one) and three as improved (intervention events per job, blocking findings per job, time to merge). It gives no verdict on the cost rows.

- **Unattended completion in counts:** 4 attended jobs out of 26 against 2 out of 27, a difference of 2 jobs.
- **Rates:** 22/26 = 84.6%, 25/27 = 92.6%, 3/68 = 4.4%, 2/73 = 2.7%, 3/25 = 12.0 per 100.
- **Oddity worth one clause:** "interventions" moved both ways. Unattended completion fell (jobs with any intervention, 2 to 4) while intervention events per job improved (5 events to 1). They are different counts.

**Counts and ticket mix** (same report):

| view | finished | merged | bug | feature | chore | active hours | controller runs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S2 | 26 | 25 | 8 | 9 | 8 | 33.66 | 4 closed, 1 open |
| S1 | 162 | 161 | 41 | 85 | 35 | 67.69 (from coverage start) | 7 closed |
| S1w | 27 | 27 | 2 | 17 | 8 | 53.82 | 5 closed |

**By ticket type** (delivered per active hour, S2 against S1w):
- bug 0.24 (8 over 33.66 h) against 0.04 (2 over 53.82 h);
- feature 0.27 (9) against 0.32 (17);
- chore 0.24 (8) against 0.15 (8).

"The whole rise in delivered per active hour is in bugs and chores; features per active hour fell. Whether that is the mode or the mix is not separable here: _provisional_."

**The report's caveats ("### What is not comparable", "## Not measured", "## Limits"):**
- **Sample:** "a few events on samples of 25 to 27".
- **Ticket mix:** "S1w is feature-heavy (17 of 27 merged); S2 is even (8 bugs, 9 features, 8 chores)."
- **Builder model:** "S2 fable 18, opus 8; S1w opus 15, fable 12". Suggest "the builder model mix differed" without naming models unless the series already does.
- **Builds:** each view ran different orch builds (three in S2's closed runs, four in S1w's), and changes that landed in between "act on the measured stages".
- **Correctives:** all 3 are `inferred` ("blame candidates"), "on two S2 jobs, neither of which carries a `job.overlap` event"; none is `confirmed` in any view. Also "S2 jobs are at most two days old at the cut-off; a corrective not yet filed is not counted, in either direction."
- **Failed runs:** "The 3 failed S2 runs were all in chore jobs and all flagged `passed-on-rerun`".
- **Scope:** one repository; "the second repository ran no setting-2 work".
- **Self-reference:** the job that wrote the report was itself a setting-2 job, unfinished at the cut-off, "so it is in no figure".

## 5. Failure by load

**Definition.**
- Source: `docs/metrics.md` table row "Failure by load": "Verification runs, failed ones, and the failure rate per bucket of `load.start.busy`: `<0.5`, `0.5-0.8`, `>=0.8`". A run without `load` is not covered.
- Code: `src/ops/metrics.ts` line 1771: `busy < 0.5 ? '<0.5' : busy < 0.8 ? '0.5-0.8' : '>=0.8'`. So 0.5 is in the middle bucket and 0.8 in the top one.
- `busy` (`src/ops/load.ts`, `busy()` and `times()`): one minus the idle share of all logical CPU time between two `os.cpus()` snapshots, a fraction from 0 to 1. So 0.5 means half of all logical CPU time was busy and 0.8 means 80%. The machine has 12 logical CPUs (lock report).
- When sampled (`docs/decisions/2026-11-29-verification-wait-and-load.md`): "`start.busy` is one `os.cpus()` sample of `loadSampleMs` (default 1000 ms) taken under the lock before the first check". It is one one-second sample at the start of the run, after the run has the lock. "`os.loadavg()` is not used: it reads 0 on Windows."
- Unit: a verification run is one `verification_runs` row, one `orch verify` invocation running the repository's checks in order. A failed run stopped at its first failed required check.

**Counts.** Recording began 2026-11-29T18:05:45Z; 728 of 1298 runs carry a load.

| scope (as of 2026-12-21 unless dated) | <0.5 | 0.5-0.8 | >=0.8 |
| --- | --- | --- | --- |
| All repositories, whole history | 61 of 628 (9.7%) | 8 of 48 (16.7%) | 17 of 52 (32.7%) |
| orch only | 27 of 485 (5.6%) | 2 of 34 (5.9%) | 7 of 32 (21.9%) |
| second repository only | 29 of 115 (25.2%) | 4 of 8 (50.0%) | 10 of 19 (52.6%) |
| all others together (derived by subtraction) | 5 of 28 | 2 of 6 | 0 of 1 |
| Lock report snapshot (to 2026-12-04), all | 23 of 148 (15.5%) | 3 of 8 (37.5%) | 10 of 20 (50.0%) |
| Lock report snapshot, orch | 3 of 81 | 0 of 3 | 0 of 1 |
| Lock report snapshot, second repository | 20 of 67 | 3 of 5 | 10 of 19 |
| orch, jobs finished before 2026-12-15 | 18 of 429 (4.2%) | 0 of 20 (0.0%) | 5 of 22 (22.7%) |

**Concentration at the time of the lock report** (`docs/verification-lock-report.md`, "### By check" and "## Inference"):
- "`test-e2e` holds 33 of the 42 failed runs and 29 of the 35 flagged failed runs". That check is the second repository's Playwright end-to-end suite.
- Of the 20 runs at `>=0.8`, 19 were the second repository's.
- "In the second repository, `test-e2e` failed 12 of 23 under load against 18 of 65 without, and 27 of 70 with another child. orch shows no such pattern (3 failures in 85 loaded runs). Most `test-e2e` failures are flagged flaky. A Playwright suite that is timing-sensitive under CPU contention would fit this, but nothing here shows it."
- "This is an association over these sample sizes, not a cause."
- "The failure rate rises with load inside the second repository, but repository, check, and period all move together."
- orch's local checks in that period were four fast ones (typecheck, lint, format, build); its test suite ran on GitHub.

**How that qualifies "checks fail more on a busy machine":**
- The pooled jump (9.7% to 32.7%) overstates it. The second repository fails a quarter of its runs even when quiet and supplies 19 of the 52 busy-bucket runs but only 115 of the 628 quiet ones.
- Within each repository the direction holds: orch 5.6% to 21.9% (7 of 32), the second repository 25.2% to 52.6% (10 of 19).
- orch's middle bucket is flat (5.9%).
- The counts are small: 7 and 10 failures.
- The decision's own bar for "not one repository's" is 30 runs at `>=0.8` in each of two repositories with at least twice the quiet rate in both. The second repository has 19 and has not run since 2026-12-01, so the bar is not met. No record says orch's own association is established. I have not broken today's orch failures down by check.
- It is one one-second CPU sample per run.

**Causal wording.** It is not correct to say the load data is why verification runs one at a time.
1. The lock was added 2026-11-16 on an observation, with no numbers.
2. Load was first recorded 13 days later.
3. Every load figure was recorded with the lock on, so it measures a verification run beside other work (agent sessions, anything else on the machine), never two verification runs beside each other. The report says: "**Run-over-run overlap.** The lock prevents two runs from overlapping, so the data cannot show what that would cost."
4. The 12-03 decision kept the lock because it was nearly free.

Accurate reader-facing wording:

> I had made verification run one at a time back in November, after watching heavy test suites fail for reasons that were about the machine and not the code. The numbers recorded since point the same way: runs that started on a busy machine failed more often (17 of 52 at 80% CPU or more, against 61 of 628 below 50%, as of December 21). That is an association from one one-second sample per run, and much of it is one browser test suite in a second repository. It was not the reason for the lock, and it cannot be: with the lock on, no two verification runs ever overlap to be measured. What decided the lock was its price.

## 6. Where the rule lives in code

**It mostly does not, and the post should say so.**

- **The 20 and the 3-event band:** not implemented for the 12-10 comparison. Grep over `src/` finds no "not shown", "not judged", or "short by". They are applied by hand in `docs/parallel-children-report.md` ("## Minimum sample" and "## Result" tables: "short by 18", "**not judged**", "Below the minimum nothing is judged, so no comparison here has a direction.") and `docs/decisions/2026-12-13-n-children-evaluation.md`. Those are N-children material; cite them only as "where the rule was applied", since the post must not build on that mode.
- **What the tool does enforce:** the counting convention. `orch metrics --help` says: "carry "n of m": n samples measured out of m that should have one. A value with no sample prints n/a, never 0." Every rate ships with its raw counts, which is what makes a hand-applied 3-event band possible.
- **Grouping code:** `src/ops/metrics.ts` (`LOAD_BUCKETS`, `failureByLoad`, `COMPANY_GROUPS = ['alone', 'other-repo', 'same-repo']`, `failureByCompany`). Printing: `src/cli/metrics.ts`, `formatCompany`.

Excerpt showing the `n/a` logic for an unfilled group (`src/cli/metrics.ts`, lines 325 to 337):

```ts
/** The three readings by company (docs/metrics.md "Company"); a group with no covered member is n/a. */
function formatCompany(m: Metrics): string[] {
  const f = m.failureByCompany;
  const d = m.deliveredByCompany;
  const c = m.sharedBaseCost;
  const runs = (label: string, g: CompanyRuns, of: number, what: string) =>
    g.runs === null || g.failed === null || g.changed === null || g.flaky === null
      ? `${label}: n/a`
      : `${label}: ${n(g.runs)} of ${n(of)} runs; failed ${n(g.failed)} of ${n(g.runs)}, changed ${what} ${n(g.changed)} of ${n(g.runs)}, flaky ${g.flaky.n === null ? 'n/a' : n(g.flaky.n)} of ${n(g.flaky.covered)} covered runs`;
  const jobs = (label: string, g: CompanyJobs, of: number) =>
    g.jobs === null || g.delivered === null
      ? `${label}: n/a`
      : `${label}: ${n(g.jobs)} of ${n(of)} jobs; ${num(g.perChildHour)} delivered per child hour (${n(g.delivered)} tickets over ${num(g.childHours)} child hours)`;
```

**A minimum sample of 20 does exist in code, for a different comparison.** `src/core/model-notes.ts` compares models' review objection rates and refuses to compare below 20. It is the same idea, mechanized, and a legitimate "this is what it looks like in code" excerpt if labeled as a sibling:

```ts
/** Reviews (or jobs) a group needs before it is compared with another. */
export const MIN_SAMPLE = 20;
...
export function rateNotes(role: string, groups: readonly RateGroup[]): ModelNote[] {
  const out: ModelNote[] = [];
  for (const g of groups) {
    if (g.reviews >= MIN_SAMPLE) continue;
    out.push(
      note(
        role,
        `${role} on ${g.label}: ${String(g.objections)} objections in ${String(g.reviews)} reviews; not enough data.`,
        g.reviews,
      ),
    );
  }
  const ready = groups.filter((g) => g.reviews >= MIN_SAMPLE);
  for (const [a, b] of pairs(ready)) {
    ...
    const z = zScore(a.objections, a.reviews, b.objections, b.reviews);
    const text =
      Math.abs(z) >= 1.96
        ? `${role} on ${a.label} objects ${z > 0 ? 'more' : 'less'} often than on ${b.label} (${counts}).`
        : `${role} on ${a.label} vs ${b.label}: ${counts}; too few reviews to tell.`;
```

That code uses a z-test at 1.96 for its "can't tell" band, not the 3-event band.

**Real `orch metrics` output with unfilled groups** (2026-12-21, whole history, exact lines, no repository names in them):

```text
Verification failure beside other children, by number of live children (the larger of the two points; out of the group):
  other-repo 1: n/a
  other-repo 2: 1 of 1 runs; failed 0 of 1, changed number 0 of 1, flaky 0 of 1 covered runs
  other-repo 3: n/a
  other-repo 4: n/a
  same-repo 1: n/a
  same-repo 2: 80 of 80 runs; failed 10 of 80, changed number 22 of 80, flaky 8 of 80 covered runs
  same-repo 3: n/a
  same-repo 4: n/a
```

The tool never prints "not shown" or "not judged". The `same-repo 2` line is the opt-in N-children mode; showing it invites the dropped claim. If used, crop to the `other-repo` lines and say "one run where the rule asks for twenty".

## 7. Terminology

- **Controller**: the foreground `orch start` process that takes tickets from the queue and launches Claude sessions for them.
- **Controller-active hour** (metrics: "Active hours"): summed active time of closed controller runs in the window, from the session logs; an open run is not counted. Recorded only from 2026-11-29T17:51:18Z. Derived from wall-clock gaps, and it includes time the controller waited with no child (CI reads, empty-queue waits of up to 60 minutes).
- **Delivered** (metrics: "Delivered tickets"): distinct tickets of completed jobs with a verified merge to the base branch (`pr.merged` with `ok: true`, a merge commit, `verified: true`, and a ticket id). "Delivered per active hour" is covered delivered tickets divided by active hours.
- **Setting 1 / setting 2**: the value of `maxJobsInFlight` in the controller run that gave a job its Claude session; runs from before the setting existed count as 1.
- **`maxJobsInFlight`**: per-repository user setting for how many jobs of one repository may be in flight at once. Default 1. At 2 in the 12-03 mode, a second ticket could start only while the first waited for its delivery CI verdict, still with one Claude session at a time. Range is now 1 to 4.
- **`maxChildren`**: per-repository user setting for how many Claude sessions ("children") a controller may run at once. Default 1, range 1 to 4, added 12-12, opt-in. Say it exists and is opt-in, nothing more.
- **Child / Claude child**: one headless Claude Code session launched by the controller for one job.
- **Corrective ticket**: a later ticket recorded as fixing something an earlier merged job caused. Causes are `confirmed`, `inferred`, or `suspected`. "`inferred` means "blame candidate": the last commit to touch lines a bug fix changed, not proof that the job introduced the defect." Reported per 100 merged jobs.
- **Intervention**: a recorded event where a person stepped into a controller-run job (resume, cancel, needs-human answer, manual merge, policy acceptance, and so on). **Unattended completion** is controller-run jobs that merged by the controller with no intervention, over finished controller-run jobs.
- **Verification run**: one `orch verify` invocation, one `verification_runs` row, running the repository's declared checks in order on a pinned commit.
- **The verification lock**: a machine-wide file lock (`verify.lock`, one per installation) so only one verification run executes at a time across all repositories; others wait in line. **Lock wait** is the time from requesting to taking it.
- **Build visit / build time**: one pass of a job through its build stage. Build time splits into agent time, check execution, and lock wait.
- **Blocking finding**: a reviewer finding marked blocking in a job's consolidated review.

## 8. Caveats and what would falsify the claims

**Must accompany the claims:**
- **CI overlap:** provisional; 25 against 27 jobs; one repository; about two days of setting 2; ticket mix, orch builds, and builder model mix all differed; correctives are blame inference and not on overlapped jobs.
- **The 12-10 record's caveat:** the gain is "larger than the mode can explain" (CI is 17% of stage time), so +48% is a measured difference between two periods, not an effect size for the mode. Never write "overlap made it 48% faster".
- **Comparison group:** S1w is the 27-job window chosen in the report for comparability. The baseline printed in the rule was 0.47 over 20 jobs (to 12-03T03:00Z); the window later extended to when the mode landed (12-03T12:47Z), giving 0.50 over 27.
- **Lock:** four days and six hours, two repositories, 244 runs. "Reused runs" are not recorded. orch alone had a P90 of 5.06 min (over the 5-minute line, which the record scopes to the all-repositories row).
- **Load:** association only; one-second sample; concentrated in one Playwright check at report time; lock on throughout.
- **Rule placement:** the 12-10 rule is applied by hand. The reopening conditions for the lock were written after its data.
- **Not every speed change followed this method.** Keep the "the rule I used for these questions" phrasing.

**Live numbers that undercut a careless reading (use as hedges, not as findings; no record analyzes them):**
- **orch since the 12-05 cut-off:** setting 2 delivered 0.60 per active hour (43 tickets, 72.02 h) against 0.55 at setting 1 (77 tickets, 139.25 h). The gap is +9%, on larger samples. It is confounded by the opt-in children mode and a mid-December disruption. This supports "the first result could not be trusted in either direction" and supports dropping "the factory got faster".
- **Lock cost, whole history today:** 7.1 h waiting, against 224.5 h agent and 38.7 h execution = 2.6%; P90 1.5 min (727 of 1290). Since 12-04 alone it is roughly 3.9% (6.6 h against 133.3 h and 27.3 h). Still under the 5% and 5-minute reopening lines, but "0.50%" must be dated: "over the four days measured".
- **orch's own repository** is configured at `maxJobsInFlight` 2 and `maxChildren` 2 today; every other repository is at 1. So "the mode stays opt-in" is true as a default, while the author opted in on the tool's own repository. If the post says "stays opt-in", do not imply it is unused.

**Routine changes that would falsify text:**
- Any new verification run moves the failure-by-load counts (626 became 628 since the last report).
- The `other-repo` group filling.
- A new decision record superseding the lock decision, which is plausible given 2.6% and rising.
- `maxChildren` or `maxJobsInFlight` defaults changing from 1.
- The second repository running again (its busy bucket has been frozen at 19 since 12-01).
- The 12-05 record already carries "Superseded in part" for the no-second-child decision.

## 9. Visuals, with data

**(a) CI overlap scoreboard** ("one big bar up, small counts the wrong way").
- Top: two bars, 0.50 (27 tickets over 53.82 h, setting 1 window) and 0.74 (25 tickets over 33.66 h, setting 2), labeled +48%.
- Below, a dot or slope row per counter-measure in raw counts, grouped by direction (S1w to S2):
  - Worse: corrective tickets 0 of 27 to 3 of 25 (+3); jobs with any blocking finding 4 of 27 to 7 of 25 (+3); jobs needing a person 2 of 27 to 4 of 26 (+2; from unattended 25 of 27 to 22 of 26); flagged flaky runs 1 of 73 to 3 of 68 (+2); failed verification runs 2 of 73 to 3 of 68 (+1).
  - Better: intervention events 5 over 27 jobs to 1 over 26; blocking findings per job 0.59 (16 over 27) to 0.52 (13 over 25); time to merge median 1.7 h to 1.5 h, P90 5.7 h to 3.3 h.
- Optional overlay: a shaded "3 events or fewer" band covering every worse row, captioned as the band the later rule would draw. Caption it as the later rule; the first rule had no band.
- Footnote: 25 to 27 jobs per group; ticket mix, builds, and builder models differed; provisional.

**(b) Failure rate by load bucket.** Three bars with counts on them: 61 of 628 (9.7%), 8 of 48 (16.7%), 17 of 52 (32.7%), axis labeled "CPU busy at the start of the run: under 50%, 50 to 80%, 80% or more", dated 2026-12-21. I strongly recommend the split version, as small multiples or paired bars:
- orch: 27 of 485 (5.6%), 2 of 34 (5.9%), 7 of 32 (21.9%);
- a second repository: 29 of 115 (25.2%), 4 of 8 (50.0%), 10 of 19 (52.6%).

That shows the mix effect honestly. Caption: one one-second sample per run; association, not cause.

**(c) Timeline of rules.** Dates are local (PST) commit dates, which match the record file names. All verified from `git log --diff-filter=A`.

| date | what | commit, local time |
| --- | --- | --- |
| 2026-11-16 | Verification runs one at a time (the lock) | `28daff5`, 11-16 08:07 |
| 2026-11-28 | Throughput becomes the fifth fit criterion; parallel work reopened "gated by measurement" | `c9c1a1c`, 11-28 19:11 |
| 2026-11-29 | Lock wait and machine load start being recorded | `67bd85e`, 11-29 03:28; first figures 11-29T17:59Z |
| 2026-12-02 | Rule 1 written, with baseline | `13e1bcb`, 12-02 19:28 (12-03T03:28Z) |
| 2026-12-03 | Overlap mode reachable (opt-in) | `f0b2151`, 12-03 03:42; landed 12-03T12:47Z per report |
| 2026-12-03 | Lock stays strict (report cut-off 12-04T00:00Z) | `1aff7dc`, 12-03 19:53 |
| 2026-12-03 (local) | First controller run at setting 2 | 12-04T03:34:28Z = 12-03 19:34 PST, per report |
| 2026-12-05 | Overlap stays opt-in (report cut-off 12-05T18:00Z) | `32e6d2f`, 12-05 12:18 |
| 2026-12-10 | New rule: minimum sample 20, 3-event "not shown" band, new comparison group | `f52494e`, 12-10 07:53 |

The six requested dates (11-16, 11-28, 12-02, 12-03, 12-05, 12-10) are all correct in local time. In UTC, the 12-02 and 12-03 commits fall on the next day. Use the record dates and avoid exact hour claims across zones.

Alternative for (c): a five-slot card that doubles as the section 7 template, with each slot showing which rule supplied it:
- Primary measure: rule 1.
- Counter-measures: rule 1's seven.
- Minimum sample: 12-10, 20 per group.
- "Not shown" band: 12-10, 3 events or fewer.
- What would reopen: 12-03 and 12-05 lists, "Meeting them reopens the question; it does not decide it."

The card makes it visible that no single orch record had all five parts.

## 10. "Three days" and "before the data"

**"Three days after the rule was written":** true by calendar date (record dated 2026-12-02, decision 2026-12-05, both local commit dates). Elapsed time between first commits is 2 days 16 hours 50 minutes (12-02 19:28:48 to 12-05 12:18:27 PST). "Three days later" is fine. "72 hours later" would be false.

**"The rule was written before the data":** literally true for the experimental arm, with a qualifier for the control arm.

- Rule first committed: 2026-12-03T03:28:48Z.
- Setting 2 became reachable: 2026-12-03T12:47Z (9 h 18 min later).
- First controller run at setting 2 started: 2026-12-04T03:34:28Z (24 h 6 min after the rule).
- First setting-2 job finished: 2026-12-04T05:51Z.
- Not one minute of setting-2 data existed when the rule was written. The rule's three bullets have not been edited since.

Qualifiers the writer needs:

1. **The control group was mostly already recorded and was printed inside the rule.** The baseline (20 jobs, 42.48 h, to 12-03T03:00Z) is the bulk of the eventual S1w comparison window (27 jobs, 53.82 h, to 12-03T12:47Z). So the rule was written with the baseline in view (0 correctives of 20, 18 of 20 unattended, 2 of 57 failed), as a baseline should be. Say "before the mode had run once" or "before the new mode produced a single number", not "before any data".
2. **The comparison window (S1w) was fixed in the report, not in the rule.** The rule says only "comparable periods of real backlog work". The report chose the window from the start of session-log coverage to the moment the mode landed. That is a defensible choice, made after the data existed, and it is a gap in the rule worth admitting in the template: name the comparison window in advance.
3. **The 12-10 rule was also before its own experiment's data** (the mode it judges became reachable on 12-12), but it was written after, and because of, the 12-05 result, with its band sized from that result.
4. **The lock's reopening conditions postdate the lock data** (section 3d).

Suggested exact sentence: "The rule was committed on the evening of December 2. The mode it would judge became switchable the next morning and ran for the first time a day after the rule was written."

## Relevant files

- `docs\decisions\2026-11-16-verify-runs-one-at-a-time.md`
- `docs\decisions\2026-11-28-fifth-fit-criterion-throughput.md`
- `docs\decisions\2026-11-28-parallel-tickets-within-a-repository-reopened.md`
- `docs\decisions\2026-11-29-verification-wait-and-load.md`
- `docs\decisions\2026-12-02-ci-overlap-first-concurrent-mode.md`
- `docs\decisions\2026-12-03-verification-lock-stays-strict.md`
- `docs\decisions\2026-12-05-ci-overlap-stays-opt-in.md`
- `docs\decisions\2026-12-10-same-repository-parallel-is-a-goal.md`
- `docs\decisions\2026-12-14-orch-runs-reviews-before-ci.md` (287 of 338 only)
- `docs\ci-overlap-report.md`
- `docs\verification-lock-report.md`
- `docs\parallel-children-report.md` (hand-applied minimum-sample table)
- `docs\metrics.md`
- `src\ops\metrics.ts`, `src\cli\metrics.ts`, `src\ops\load.ts`, `src\core\model-notes.ts`

## Validation pass, 2026-12-21 (review)

Read-only pass on the finished draft at the same HEAD (`8e49be1`), with `orch metrics` re-run late on 2026-12-21. Every verbatim quote, the timeline dates, the lock figures, the overlap table and the terminology were confirmed. Corrections applied to the post:

1. **"blame inference" quote.** "the last commit to touch lines a bug fix changed, not proof that the job introduced the defect" is in `docs/metrics.md` ("Corrective tickets"), not in the overlap report, which says only "the corrective rate is blame inference". The post now attributes it to the metrics reference.
2. **"an association over these sample sizes, not a cause".** In the lock report that sentence follows the comparison of runs beside another live Claude child (31 of 102 against 5 of 74), not the CPU-busy buckets. The report's reading of CPU load is in "Inference": "Load goes with failure in one repository and one check". The post now quotes that.
3. **Fit criteria.** The record says "without disproportionately weakening the others"; the post had dropped "disproportionately".
4. **"Jobs where a person stepped in" (2 of 27 to 4 of 26).** The report's measure is unattended completion (25 of 27 to 22 of 26); the four setting-2 jobs include controller stops, not only a person's action. Relabeled "jobs not finished unattended" in prose, table and figure.
5. **"Four of the things counted against the gain".** Jobs with a blocking review finding is not one of the rule's seven; the report computed it and named it in the verdict as a quality measure. Three of the seven are named as worse (corrective rate, unattended completion, verification failure rate, where failed and flaky count as one). The post now says the report names four measures as worse, three from the rule's list. The figure's panel title changed from "Counted against it" to "Named as worse".
6. **Lock sample.** The four days and six hours is the instrumented period and 177 runs carry a wait; 244 is every run of the jobs in the cohort. Reworded to "177 of 244 verification runs recorded their wait".
7. **"Two weeks older".** The lock (11-16) is 13 days older than the first load figure (11-29).
8. **"Every verification run records" load.** Not quite every run carries one (666 of 673 among jobs finished since December 1). Reworded.
9. **"It replaces it".** The 12-10 record replaces the first rule "for this comparison" only; the 12-02 rule and the 12-05 verdict stand for CI overlap. The post now says "for this comparison".
10. **"The record ends with a section".** "What would reopen this" is the last heading, but a dated note follows it. Now "has a section".
11. **`maxJobsInFlight` at 2 means one session at a time** only in the 12-03 mode (while `maxChildren` stays at its default of 1). The post now says "this mode".

Live figures re-read late on 2026-12-21 (both repositories ran verification that day, so the morning reading in section 2 is superseded; the post and the load figure use these):

```text
Build split (391 of 710 build visits): agent 225.8h, verification 40.4h, waiting for verification 7.3h
Verification wait: median 0.0s, P90 1.5m (739 of 1302)
Failure by load (741 of 1311 runs with a load): <0.5 62 of 637 (9.7%), 0.5-0.8 8 of 49 (16.3%), >=0.8 19 of 55 (34.5%)
  other-repo 1: n/a
  other-repo 2: 12 of 12 runs; failed 3 of 12, changed number 6 of 12, flaky 3 of 12 covered runs
  other-repo 3: n/a
  other-repo 4: n/a
```

- Lock wait share: 7.3 h of 273.5 h = 2.7% (was 2.6%).
- orch: 27 of 490 (5.5%), 2 of 34 (5.9%), 7 of 33 (21.2%).
- Second repository: 30 of 119 (25.2%), 4 of 9 (44.4%), 12 of 21 (57.1%). Its busy bucket is 21 runs, still under the 30 the lock decision asks for. Section 5's note that it had not run since 2026-12-01 no longer holds.
- The `other-repo 2` group is 12 verification runs and 5 jobs (4 tickets), still under 20, so "nothing is judged" holds.

Caveats the expert named that the post does not carry (left for the author):

- Two of the rule's seven cost rows moved slightly the wrong way without being named in the verdict: repeat visits 54 to 58 (2.00 to 2.23 per job) and discarded work 0 to 1 job.
- The 12-10 record also says the interventions were not concurrency causes, the 3 correctives are on two jobs with no overlap event, and the 3 failed setting-2 runs were all `passed-on-rerun`. Those 3 failed runs are the same runs as the 3 flagged flaky, so the scoreboard's two verification rows show the same three runs twice.
- The lock's P90 reopening line was scoped to the all-repositories row 78 minutes after the report, when orch's own row already read 5.06 minutes; the report says so.
- The "Meeting them reopens the question" list is about a second Claude child, and since 12-10 its conditions no longer gate that design.
- orch has run with more than one child since 12-12, so later setting-2 figures are not a clean continuation of the CI-overlap experiment.
- The "Minimum sample" quote stops one sentence early: "Both are this record's figures, and the design ticket (0458) may revise them, with its reason, before a result is judged." A 12-12 note says they were not revised.
- Every "as of December 21" number moves with each verification run; re-read at publish.

## Follow-up, 2026-12-22 (author decisions)

- Fewer numbers in the prose: the frozen experiment results stay (0.74 against 0.50 with their ticket counts, the counter-measure counts, the 0.50% lock share, the minimum sample of 20, the 3-event band). Live figures read on 2026-12-21 are now rounded shares or words, dated once per section; the load figure and its table keep the real values.
- Scoreboard: the "flagged flaky" row (1 of 73, 3 of 68) and the "failed verification runs" row showed the same three setting-2 runs twice. They are now one row: failed verification runs 2 of 73, then 3 of 68, all 3 passed on rerun. Four rows are named as worse, matching the four measures in the report verdict.
