# Domain brief: orch series, post 1 ("Give Claude Code a backlog, get verified merges")

Read-only pass over the orch checkout on 2026-12-21 (local `main` = `origin/main` as last fetched = `8e49be1`, last commit 2026-12-17; I did not fetch). I did not read `private/`, `.env`, `mail.env`, `.secrets/` or `secrets-enc/`.

Three things to know first:
- **The outline's 0370 figures all check out.** The corrections are to "twelve agents", the stage order of this run, and the headline numbers, which moved today.
- **The A-to-B grade change is half observed.** B is what orch prints today; A is inferred from the old rule and the ticket's wording.
- **Raw records contain things to elide.** The PR body, event log and regression logs hold local Windows user-profile paths, and the mail event holds a message id. None is reproduced here.

---

## A. Strongest story, and what is worth emphasizing

**The story:** a bug ticket saying "orch gives a repository credit for tests its checks do not run" was filed at 9:02 pm. The next morning orch took it and merged the fix in 56 minutes with no human action on the job. The fix's visible effect is that orch's own readiness now prints `grade B (3/4)` with `local tests: unknown`. The opener's subject is the tool marking itself down.

What is surprising or worth leaning on:

1. **The record flags its own gaps.** The builder wrote that it did not run the full suite. The correctness reviewer wrote "The logs do not print HEAD, so I relied on the coordinator's statement that run 808 is for 45797fc." The approver left AC9 to GitHub's verdict. These admissions are quotable.
2. **Two commits, two full verification runs.** The simplifier's one accepted finding moved HEAD from `77b1b14` to `45797fc`. Run 807 no longer counted, so orch ran 808 and the red/green regression pair again. This shows "evidence is for one commit" without explaining it.
3. **Nobody chose the regression tests.** orch ran the four test files the diff changed, on the base (9 failed, 225 passed of 234) and at HEAD (234 passed).
4. **For 13 m 36 s no Claude session existed.** The first session exited at `ci`; the controller polled GitHub 10 times by itself, then launched a second session for review and approval. That is the "two planes" in one picture.
5. **The receipt's last line names a GitHub setting, not an orch feature.** "Assurance prevented" exists because the base branch requires an up-to-date head. That is the "GitHub enforces" quarter of the split.
6. **0370 is a clean run and faster than typical.** It took 56 minutes against a whole-history median of 1.4 h and P90 of 9.2 h. Say so once.

---

## B. Verified facts for ticket 0370 / job `job-2e3aa97b`

Sources: `orch ticket show 370`, `orch job show job-2e3aa97b`, `orch job usage job-2e3aa97b`, `orch --json job events job-2e3aa97b`, `gh pr view 296 --json ...`, `git show 6df4b25`, and the artifact directory `<data>/jobs/job-2e3aa97b/artifacts/` (`<data>` is the user data directory, `%LOCALAPPDATA%/orch` on Windows).

### B.1 Identity

| fact | value | source |
| --- | --- | --- |
| Ticket | 0370, "Make repository readiness report what orch actually verified", type bug, P2, area ops, effort 0.075 days (1.8 h), filed by a person | `orch ticket show 370` |
| Job | `job-2e3aa97b`, mode `full`, base `main` | `orch job show` |
| Branch | `factory/job-2e3aa97b-ticket-0370-make-repository-readiness-re` | `orch job show` |
| Base commit | `33bf2b2` | `worktree.created` event |
| Build commit | `77b1b14` | `build.md`, artifact row |
| Verified and merged head | `45797fc953c429e251bcfd29e55650ff32a7cbd8` | receipt, `gh pr view` |
| Merge commit | `6df4b2557783e3bbd0365d5b0d8fb6a9083f48e5` | receipt, `git show` |
| PR | #296, state MERGED, +187 / -33, 10 files | `gh pr view 296`; `git diff --shortstat 33bf2b2 6df4b25` agrees |
| Review rounds | 1 of 3; CI repairs 0 of 2; CI re-runs 0 | receipt |
| Human decisions | None | receipt |

Files changed (additions/deletions):

| file | + | - |
| --- | --- | --- |
| `README.md` | 9 | 6 |
| `docs/decisions/2026-12-05-readiness-reports-three-facts.md` | 36 | 0 |
| `src/cli/init.ts` | 8 | 4 |
| `src/core/readiness.ts` | 52 | 7 |
| `src/ops/init.ts` | 2 | 2 |
| `tests/init.test.ts` | 12 | 4 |
| `tests/readiness.test.ts` | 49 | 6 |
| `tests/server-readiness.test.ts` | 9 | 3 |
| `web/src/Actions.tsx` | 1 | 1 |
| `web/src/App.test.tsx` | 9 | 0 |

### B.2 Timeline

Timezone: the database stores UTC; the commit timestamps are `-0800`, so local time is PST. All times are 2026-12-05 UTC unless marked. The offset column counts from job creation.

| UTC | PST | offset | event | source |
| --- | --- | --- | --- | --- |
| 05:02:07 | 21:02:07 (Dec 4) | -9 h 53 m 21 s | ticket filed | ticket `createdAt` |
| 14:55:27.931 | 06:55:28 | 0:00 | job created by the controller; models drawn in the same write | `job.created`, `models.drawn` |
| 14:55:29.7 | 06:55:30 | +0:02 | worktree created from `origin/main` at `33bf2b2` | `worktree.created` |
| 14:55:31.7 | 06:55:32 | +0:04 | Claude session 1 attached | `session.attached` |
| 14:55:50.7 | 06:55:51 | +0:23 | `spec` starts | `stage.started` |
| 14:58:15 | | +2:47 | `spec.md` registered | `artifact.registered` |
| 14:58:48 | | +3:20 | `spec-review-1.md` registered, PASS | artifact row, marker `pass` |
| 14:58:55.8 | | +3:28 | `spec` completed | `stage.completed` |
| 14:59:02.2 | 06:59:02 | +3:34 | `build` starts | |
| 15:08:31.7 | | +13:04 | verification run 807 starts on `77b1b14` (typecheck, lint, format, build) | `verification.started` |
| 15:11:25.3 | | +15:57 | run 807 passed | `verification.completed` |
| 15:17:27.4 | | +22:00 | regression record 20 passed for run 807 | `verification.regression` |
| 15:18:17 | | +22:49 | `build.md` registered against `77b1b14` | |
| 15:18:18.8 | | +22:51 | `build` completed | |
| 15:18:25.5 | 07:18:26 | +22:58 | `simplify` starts | |
| 15:18:52 | | +23:24 | `round-1/simplify-review.md` registered | |
| 15:21:55.7 | | +26:28 | run 808 starts on `45797fc` | |
| 15:24:49.7 | | +29:22 | run 808 passed | |
| 15:30:45.4 | | +35:17 | regression record 21 passed for run 808 | |
| 15:31:02 | | +35:34 | `round-1/simplify.md` registered against `45797fc` | |
| 15:31:04.3 | | +35:36 | `simplify` completed | |
| 15:31:32.3 | 07:31:32 | +36:04 | `pr` starts (pre-review pass) | |
| 15:31:36.7 | | +36:09 | branch pushed | `branch.pushed` |
| 15:31:44 | 07:31:44 | +36:16 | PR #296 opened as a draft | GitHub `createdAt`; orch `pr.recorded` at 15:31:45.3 |
| 15:31:51.2 | | +36:23 | `pr` completed | |
| 15:32:02.9 | 07:32:03 | +36:35 | `ci` starts (pre-review pass); first poll says pending on 7 required checks | `ci.observed`, polls 1 |
| 15:32:26.3 | | +36:58 | session 1 exit recorded: 2,218 s, exit 0, 26 turns | `runner.session` |
| 15:32 to 15:45 | | | controller polls GitHub alone, polls 2 to 10 | `ci.observed` |
| 15:45:58.5 | 07:45:59 | +50:31 | all 7 required checks passing on `45797fc` (poll 10) | `ci.observed` |
| 15:45:59.5 | | +50:32 | `ci` (pre-review) completed | |
| 15:46:02.4 | 07:46:02 | +50:34 | Claude session 2 attached | `session.attached` |
| 15:46:24.0 | | +50:56 | `review` starts; six reviewers start between 15:46:25 and 15:46:29 | `review.recorded` |
| 15:48:26 to 15:48:32 | | | six verdicts recorded, all pass (each about 2 m 02 s) | `review.recorded` |
| 15:48:46.7 | | +53:19 | `round-1/consolidated.md` registered, `BLOCKING: 0` | |
| 15:48:49.0 | | +53:21 | `review` completed | |
| 15:48:56.2 | | +53:28 | `approve` starts | |
| 15:50:08.4 | | +54:40 | `decision.md` registered, APPROVE, for `45797fc` | |
| 15:50:21.8 | | +54:54 | `approve` completed | |
| 15:50:31.4 | | +55:04 | `pr` starts (delivery pass) | |
| 15:50:40.4 | | +55:12 | `pr` completed | |
| 15:50:53.3 | | +55:25 | `ci` starts (delivery pass); poll 11 says passing | |
| 15:50:58.8 | 07:50:59 | +55:31 | `ci` completed, job `completed` | `job.completed` |
| 15:51:01.2 | | +55:33 | PR marked ready | `pr.ready` |
| 15:51:27.1 | | +55:59 | session 2 exit recorded: 328 s, exit 0, 23 turns | `runner.session` |
| 15:51:36 | 07:51:36 | +56:08 | PR merged | GitHub `mergedAt`; merge commit stamped 07:51:34 -0800 |
| 15:51:39.5 | | +56:12 | orch records the merge after its second read; ticket done in the same write | `pr.merged` |
| 15:51:52.1 | | +56:24 | worktree removed, branch kept | `worktree.removed` |
| 15:51:53.3 | 07:51:53 | +56:25 | status mail sent | `mail.sent` |

Derived figures:

- **Creation to merge: 56 m 08 s**, measured to GitHub's `mergedAt`. Measured to orch's own record of the merge it is 56 m 12 s. The outline figure is confirmed.
- **Queue wait: 9 h 53 m 21 s.** Filed to merged: 10 h 49 m 29 s.
- **Agent time: 2,218 s + 328 s = 2,546 s = 42 m 26 s**, in two headless Claude Code sessions. Confirmed. This is session wall time, not model compute; subagents ran inside those sessions.
- **Creation to `completed`: 55 m 31 s** (`wallMs` 3,330,844 in `orch job usage`).
- **Time inside stages: 53 m 21 s** (3,201 s); the rest is gaps between stages.

### B.3 Stage durations

From `orch job usage job-2e3aa97b`:

| stage visit | start (UTC) | end (UTC) | seconds | m:s |
| --- | --- | --- | --- | --- |
| spec | 14:55:50.660 | 14:58:55.766 | 185.1 | 3:05 |
| build | 14:59:02.200 | 15:18:18.761 | 1,156.6 | 19:17 |
| simplify | 15:18:25.508 | 15:31:04.260 | 758.8 | 12:39 |
| pr (pre-review) | 15:31:32.320 | 15:31:51.151 | 18.8 | 0:19 |
| ci (pre-review) | 15:32:02.898 | 15:45:59.469 | 836.6 | 13:57 |
| review | 15:46:24.042 | 15:48:48.978 | 144.9 | 2:25 |
| approve | 15:48:56.248 | 15:50:21.786 | 85.5 | 1:26 |
| pr (delivery) | 15:50:31.394 | 15:50:40.391 | 9.0 | 0:09 |
| ci (delivery) | 15:50:53.281 | 15:50:58.773 | 5.5 | 0:05 |

### B.4 The stage order of this run is not the canonical one

The run went `spec, build, simplify, pr, ci, review, approve, pr, ci, completed`. That is the order for a repository whose `factory.json` says `"authority": "ci"` (`docs/workflow.md`, "Workflow"). Three consequences for the post:

- The draft PR went up before any reviewer ran.
- Reviewers ran after GitHub's full suite was green on the head.
- At the time, the pre-review pass waited for all seven required checks (`check` and `windows (1/6)` to `windows (6/6)`).

The canonical order, for the default `local` authority, is `spec → build → simplify → review → approve → pr → ci → completed`.

Staleness note: orch's own policy changed after this run. Since 2026-12-16 (commit `3585bde`, ticket 0527) it has `"preReviewChecks": ["fast"]`, so the pre-review pass waits only for a fast check and the full suite runs after approval. From 2026-12-14 to 12-16 it was briefly on `local` authority (ticket 0511, reverted in `a0117f8`). Describe 0370's order as what happened on 2026-12-05, not as what orch's repository does today.

### B.5 Reviewers and models

From the receipt and `models.drawn`:

| role | model alias drawn | verdict |
| --- | --- | --- |
| spec-writer | fable | n/a |
| spec-challenger | sonnet | PASS |
| builder | fable | n/a |
| simplifier | haiku | 2 findings, both optional (1 applied, 1 declined) |
| security | opus | pass, no findings |
| correctness | opus | pass, no findings |
| code-quality | haiku | pass, 2 minor |
| ui-design | haiku | pass, 2 minor |
| ux | haiku | pass, 3 minor |
| accessibility | haiku | pass, 1 minor marked pre-existing |
| approver | opus | APPROVE |

- **Six reviewers, one round: confirmed.** The three UI reviewers ran because the diff touched `web/src/Actions.tsx`. Test files such as `App.test.tsx` never count as UI.
- **Eleven subagent roles acted on this job**, plus the coordinating `/factory` session.
- **Consolidated findings: three MINOR, zero blocking, all left open.** Do not write "no findings".
- **Aliases only.** orch records the alias it asked for; `docs/workflow.md` says "which model actually ran is not observable."

### B.6 What the fix changed, in plain terms

- **Before:** the readiness grade counted "the policy runs tests" as true when any required check's id or argument contained the substring "test" or "check". orch's own policy (typecheck, lint, format, build) got the credit because `typecheck` and `format:check` contain "check".
- **After:** the fact has three states.
  - Yes: a required check has `test` or `tests` as a whole token.
  - Unknown: the policy has required checks and none matches.
  - No: there is no ready policy, or it has no required check.
- **Unknown never counts toward the grade.**
- **The grade prints each of its four facts on its own line** (local tests, required checks, up to date, protection), in `orch init --check` and in the dashboard's Merge dialog.
- **Readiness is still advice.** It gates nothing.
- **It is still a name heuristic.** The decision record says: "a check named `test` that runs none earns the credit."

### B.7 The A-to-B change

Observed today, from `orch init --check` in the orch checkout (read-only by its own help text):

```text
regression on
assurance prevented
ci-only   the full test suite runs only in GitHub CI (authority "ci"); the policy checks are the local fast checks
grade     B (3/4)
          local tests: unknown
          required checks: yes
          up to date: yes
          protection: yes
```

(Elided: the first five lines, with the policy path and allowed tools, and the trailing advice line.)

The "A" before is inferred, not captured. Three things support it:
- The ticket body says "Grade A currently overstates what a repository's checks prove".
- The spec lists under affected surfaces: "a policy whose only "test" evidence was a `check` substring drops one fact (this repository's own grade included)".
- The old rule plus today's three GitHub facts gives 4 of 4.

No saved pre-fix `orch init --check` output for orch's repository exists in the record. Safe wording: "orch's own grade went from A to B", backed by the ticket's sentence; avoid presenting a before-screenshot.

### B.8 Verbatim excerpts by stage

All from `<data>/jobs/job-2e3aa97b/artifacts/`. Elisions are marked `[...]`. Several excerpts contain em dashes or arrows in the original (`consolidated.md`); they are historical records.

**The ticket** (`orch ticket show 370`):

> The readiness grade's "policy runs tests" fact is a name heuristic: a check id or argument containing "test" or "check" (`runsTests`, src/core/readiness.ts). orch's own policy (typecheck, lint, format, build) gets credit only because `typecheck` and `format:check` contain "check", although no local check runs tests.

> Grade A currently overstates what a repository's checks prove, which matters most when deciding whether to enable auto-merge.

**spec.md** (9,715 bytes; Goal, Scope, 9 acceptance criteria, Risks, Verification):

> After this change the readiness report states local test execution, GitHub-required checks, and
> strict up-to-date protection as three separately visible facts, each `yes`, `no`, or `unknown`;
> ambiguous or unavailable evidence is `unknown` and never counts toward the grade. Readiness
> stays advice: it never gates, and it stays apart from the CI-authority guard of ticket 0366.

> Interpretation chosen (simplest defensible): a command name can show that a check runs tests but
> can never show that it does not, so the local-tests fact (`policyTest`, key kept) becomes
> tri-state:

From its Risks:

> - The whole-token match is still a name heuristic: `test` in a check that runs no tests earns
>   credit. The ticket fixes the known false positive, not the heuristic's nature; the decision
>   file should say so.

**spec-review-1.md** (the whole file below its heading):

> ## Findings
>
> None material. The spec covers all four ticket bullets: three distinct facts, unknown never counted as credit, the typecheck/lint/format/build false-positive test (AC4), and readiness kept apart from the 0366 guard (AC7). It matches the code: `runsTests` and `gradedReadiness` are the only users of the substring rule, `policyTest` is used in the listed tests, and `merge.ts` and `api.ts` only pass the grade through.
>
> VERDICT: PASS

**build.md**, the statement that the full suite ran on GitHub and not locally (Validation section):

> - `orch verify job-2e3aa97b`: run id **807**, status **passed**, HEAD
>   `77b1b14f98d8fc38fce639303367b6747d650528` (typecheck, lint, format, build all passed;
>   regression passed: red on base `33bf2b2`, green at HEAD, files `tests/init.test.ts`,
>   `tests/readiness.test.ts`, `tests/server-readiness.test.ts`, `web/src/App.test.tsx`).
> - Run locally by me (authority is `ci`; the full suite runs in CI, I did not run it):
>   `npx vitest run tests/readiness.test.ts tests/init.test.ts tests/server-readiness.test.ts
>   tests/job-merge.test.ts tests/init-run.test.ts tests/ci-first-required.test.ts
>   web/src/App.test.tsx`: 7 files, 303 tests passed.

And under Acceptance criteria and Known gaps:

> - AC9: partly evidenced. The typecheck, lint, format, and build parts passed in run 807; of the
>   test part I ran only the seven affected files above. The full `npm run check` suite was not
>   run locally and is left to CI.

> - Full test suite not run locally (see AC9); a test outside the seven files that depends on the
>   old rule would only show in CI. [...]

**round-1/simplify-review.md** (two findings; the first):

> 1. `src/core/readiness.ts` lines 73-79 (`UNKNOWN` table): three of the four entries are the identical string `'unknown: GitHub did not say'`. Replace the table with one constant for the GitHub facts plus the single local-tests string, [...] Saves about five lines and leaves no table to keep in step. Optional, low value.

**round-1/simplify.md** (the builder's answer):

> ## Declined
>
> - Finding 2 (`runsTests` as one regex): not applied. The reviewer marks it optional and says the
>   current form is also clear. Split-then-match states the rule the spec words ("whole token,
>   split on non-alphanumerics") directly; the single regex with two boundary groups saves one
>   line and is harder to read.

> - Not run: the full suite (authority is `ci`; it runs in CI) and `web/src/App.test.tsx` (the
>   change does not reach `web/`; the report's labels and states are untouched).

**round-1/review-security.md:**

> - Advice versus gating: `gradedReadiness(...).grade` is used only for display in src/ops/merge.ts:245 (`mergeOptIn`), src/server/api.ts:1039 (the readiness route) and `orch init --check`. `mergeDecision`, the CI-authority guard and the exit code never read it. The change makes the credit stricter (it no longer credits "check" or "typecheck") and adds no new authority.

**round-1/review-correctness.md:**

> - Verification run 808 logs: typecheck, lint, format, and build all passed. Regression red on base and green at head over the four changed test files. The logs do not print HEAD, so I relied on the coordinator's statement that run 808 is for 45797fc. The prompt says CI on PR #296 passed the full suite.
> - I ran `npx vitest run tests/readiness.test.ts` in the worktree: 12/12 passed.

**round-1/review-ux.md** (a real, unfixed minor finding):

> - MINOR `src/core/readiness.ts:` `ADVICE.policyTest` (and `unknown()` for `policyTest`) : for a
>   repository whose factory.json already has a required check `check` (typecheck/lint/format/build),
>   the advice says "Commit a factory.json with a required check named or invoking "test"", which tells
>   the user to commit a file they already have. [...]

That advice line still prints for orch's own repository today (B.7).

**round-1/consolidated.md:**

> ## Verdicts
>
> - security: PASS
> - correctness: PASS
> - code-quality: PASS
> - ui-design: PASS
> - ux: PASS
> - accessibility: PASS

It then lists three MINOR findings, one dropped as pre-existing, four sensitive test-file changes, and ends:

> BLOCKING: 0

**decision.md:**

> - AC9 (`npm run check`): met. Run 808 (typecheck, lint, format, build) valid and passed at HEAD;
>   the test part ran in GitHub CI on PR #296, all required checks passing at this exact HEAD.

> The diff does what the spec asks and nothing material beyond it. The substring heuristic is
> replaced by a whole-token tri-state rule. The four facts are reported separately as data that
> every surface renders. Unknown never counts. No gate reads readiness. [...] What
> is left for a human is a look at real `gh` output and the live dashboard. That does not block a
> draft PR.
>
> DECISION: APPROVE

**PR body, Validation section** (public, on PR #296):

> Verification run 808 at `45797fc` passed. Checks: typecheck, lint, format, build, and regression (red at base `33bf2b2`, green at HEAD). The authority is `ci`, so the full test suite is gated by GitHub CI.

### B.9 The red/green regression record

0370 has one for each verified head: regression record 20 with run 807 and record 21 with run 808, both `passed`. The logs are `verification/807/` and `verification/808/` `regression-red.log` and `regression-green.log`.

The command, identical in all four logs, chosen by orch from the diff's changed test files:

```text
command: ["npx","vitest","run","tests/init.test.ts","tests/readiness.test.ts","tests/server-readiness.test.ts","web/src/App.test.tsx"]
```

| run | head | side | log start (PST) | status | result | duration |
| --- | --- | --- | --- | --- | --- | --- |
| 807 | `77b1b14` | red, on base `33bf2b2` | 07:11:27 | failed, exit 1 | 9 failed, 225 passed (234) | 185.0 s |
| 807 | `77b1b14` | green, at HEAD | 07:14:33 | passed, exit 0 | 234 passed (234) | 176.6 s |
| 808 | `45797fc` | red, on base | 07:24:52 | failed, exit 1 | 9 failed, 225 passed (234) | 180.2 s |
| 808 | `45797fc` | green, at HEAD | 07:27:52 | passed, exit 0 | 234 passed (234) | 175.0 s |

Red excerpt, from `808/regression-red.log`:

```text
 ❯ tests/readiness.test.ts (12 tests | 5 failed) 1790ms
   ❯ gradeReadiness (7)
     × never counts an unknown fact as met, names it, and gives one advice line per unmet fact 23ms
     × reports each fact as its own entry with its own state 4ms
     × excludes every unknown fact from met, and blames GitHub only for the GitHub facts 2ms
     × does not credit typecheck, lint, format:check, and build as local tests (ticket 0370) 2ms
     × knows local tests only from a whole "test" token in a required check 1ms
```

Green excerpt, from `808/regression-green.log`:

```text
 Test Files  4 passed (4)
      Tests  234 passed (234)
```

Caveats on the regression record:
- Two of the nine red failures are `TypeError: localTests is not a function`: the new tests call a function the base does not have. A red can be a missing symbol and not a wrong answer.
- An earlier report said the command was "run twice six minutes apart". More exactly, each red/green pair starts about 3 minutes apart and takes about 6 minutes in total, and the whole pair ran twice, 13 minutes apart, once per verified head.

### B.10 The receipt

The receipt is not three lines. `docs/operations.md` shows only its `### Merge` tail (3 lines); the full receipt in the PR description is about 45 lines. This is the receipt as recorded in PR #296's body, from `gh pr view 296 --json body`, with nothing trimmed:

```text
## Merge receipt

- Job: job-2e3aa97b
- Verified commit: `45797fc953c429e251bcfd29e55650ff32a7cbd8`
- Review rounds 1/3, CI repairs 0/2, CI re-runs 0
- Sensitive changes: `tests/init.test.ts` (tests), `tests/readiness.test.ts` (tests), `tests/server-readiness.test.ts` (tests), `web/src/App.test.tsx` (tests)

### Test coverage changes

None.

### Verification checks

- typecheck: passed, 37.8 s
- lint: passed, 99.8 s
- format: passed, 23.5 s
- build: passed, 12.0 s

### Reviews

- Round 1: security pass (opus, same as author: no), correctness pass (opus, same as author: no), code-quality pass (haiku, same as author: no), ui-design pass (haiku, same as author: no), ux pass (haiku, same as author: no), accessibility pass (haiku, same as author: no)

### Models

- spec-writer: fable
- spec-challenger: sonnet, same as author: no
- builder: fable
- fast-builder: opus
- simplifier: haiku, same as author: no
- security: opus, same as author: no
- correctness: opus, same as author: no
- code-quality: haiku, same as author: no
- ui-design: haiku, same as author: no
- ux: haiku, same as author: no
- accessibility: haiku, same as author: no
- approver: opus, same as author: no

### Human decisions

None.

### Merge

Merged head `45797fc953c429e251bcfd29e55650ff32a7cbd8`, merge commit `6df4b2557783e3bbd0365d5b0d8fb6a9083f48e5`, verified: yes

- Verified head: `45797fc953c429e251bcfd29e55650ff32a7cbd8`, tree `3d219775dceb37fdddd50d01ee49452a5be60f62`
- Merge commit: `6df4b2557783e3bbd0365d5b0d8fb6a9083f48e5`, base `33bf2b23570ae89509854159c7bb2da794456124`, tree `3d219775dceb37fdddd50d01ee49452a5be60f62`
- Trees match: yes

Assurance prevented: the base branch required an up-to-date head, so the merged tree was the checked one.
```

Notes on the receipt:
- **The last line is confirmed verbatim.**
- **Today's re-render differs in two lines.** `orch ticket show 370` adds `- Human review: not declared` after the sensitive-changes line (that feature landed 2026-12-11) and drops `- fast-builder: opus` from Models (the receipt now lists only roles that ran). Quote the PR body version; it is public and is what was recorded at the time.
- **`fast-builder: opus` was drawn, not run.** The fast builder did nothing on this full job.
- **Both trees are `3d219775...`**, which is what "Trees match: yes" means.
- **The four checks total 173.1 s.**

### B.11 Outline figures: verdict

| outline figure | verdict |
| --- | --- |
| filed 2026-12-04 21:02 PST | confirmed (21:02:07) |
| job created 06:55 | confirmed (06:55:28 PST) |
| merged 07:51 | confirmed (07:51:36 PST) |
| 56 m 08 s creation to merge | confirmed, measured to GitHub's `mergedAt` |
| two Claude sessions, 42 m 26 s | confirmed (2,218 s + 328 s) |
| PR #296, +187 / -33, 10 files | confirmed |
| six reviewers, one round | confirmed |
| grade A to B, `local tests: unknown` | B and `unknown` observed today; A inferred (B.7) |
| receipt last line | confirmed verbatim |
| "eight stages" | true as the README counts them; the code's list has nine entries (C) |
| "twelve agents in them" | 12 agent definitions exist, but at most 11 act in a full job (C) |

One more fact to keep the post honest: during this run the controller was in the opt-in CI overlap mode with two tickets in flight (`runner.session` payload: `inFlight: 2`, `maxJobsInFlight: 2`). Do not write that 0370 was the only ticket being worked on.

---

## C. Stages and agents, as the code defines them

### C.1 Stages

`STAGES` in `src/core/workflow.ts`, in order:

```text
spec, build, simplify, review, approve, pr, ci, needs-human, completed
```

That is nine entries. The README's "eight stages, `spec` to `completed`" counts the path and leaves out `needs-human`, which is the parking stage any stage can escalate to. "Eight stages" is defensible as "eight on the path, plus `needs-human` where a job waits for a person". `completed` is an end state in which no work happens.

Job statuses are a separate axis (`STATUSES`, same file): `pending, running, blocked, interrupted, completed, failed, cancelled`. From `docs/workflow.md`: "**Stage** is where the job is; **status** is what is happening there".

Other facts about the shape:
- **Merge is not a stage.** From `docs/overview.md`: "A **merge** is not a stage. A job is `completed` when its PR is ready and its required checks pass on GitHub; merging happens after that and is recorded on the completed job."
- **Job modes** (`JOB_MODES`): `full` (every stage) and `fast` (opt-in via `orch do <ticket> --fast`: `build → pr → ci → completed`, one agent).
- **Two orders for a full job** (`docs/workflow.md`):
  - `local` authority, the default: `spec → build → simplify → review → approve → pr → ci → completed`.
  - `ci` authority: `spec → build → simplify → pr → ci → review → approve → pr → ci → completed`.

### C.2 Who acts in each stage

From the table in `docs/workflow.md` ("The ticket lifecycle end to end"), checked against `ROLES` in `src/core/roles.ts`:

| stage | agents | produces | what orch requires before the next stage |
| --- | --- | --- | --- |
| `spec` | spec-writer, then spec-challenger | `spec.md`, `spec-review-N.md` | Goal, Scope, Acceptance criteria sections; the latest challenge says `VERDICT: PASS` for the current `spec.md` |
| `build` | builder | commits, an `orch verify` run, `build.md` | clean worktree; a passing verification run for HEAD; `build.md` registered against that HEAD |
| `simplify` | simplifier, then builder | `round-N/simplify-review.md`, fixes, `round-N/simplify.md` | both files registered; `simplify.md` against a clean, verified HEAD |
| `review` | security, correctness, code-quality always; ui-design, ux, accessibility when the diff renders UI | `round-N/review-*.md`, `consolidated.md` | all always-on verdicts recorded against the verified HEAD; `BLOCKING: 0` to advance |
| `approve` | approver | `decision.md` | `DECISION: APPROVE` for the current HEAD; no blocking findings; verification still valid |
| `pr` | no subagent (the coordinating session calls orch) | base integrated, pushed branch, draft PR | only clean base merges since the approval; verified HEAD; policy unchanged |
| `ci` | no subagent (the coordinator or the controller, through `orch gh ci`) | GitHub's verdict for the PR head | the job's own PR; required checks passed for that commit, still the approved one |
| `completed` | none | PR marked ready | n/a; the merge follows as a separate operation |

What orch itself does, the deterministic part:
- **Queue and claim.** Picks the next ready ticket, creates the job and claims the ticket in one transaction.
- **Model draw.** Draws each role's model from a hash of job id and role.
- **Worktree.** Creates the isolated worktree and branch.
- **Transitions.** Decides which transition is legal (`transition` in `core/workflow.ts`).
- **Artifacts.** Validates each artifact's location, structure and marker line, and binds it to HEAD.
- **Verification.** Runs the checks in `factory.json`, read from the merge base, on a clean commit, and the red/green regression pair for a bug ticket.
- **Delivery.** Pushes, opens the draft PR, reads GitHub's verdict for the exact head, marks the PR ready.
- **Merge.** Merges that head where the repository is opted in, reads the PR a second time, compares trees, writes the receipt and closes the ticket in one transaction.
- **Report.** Sends the status mail.

Bounds (`DEFAULT_CONFIG` in `core/roles.ts` and `docs/workflow.md`): review rounds 3, CI repairs 2, spec revisions up to two before a third `CHANGES` escalates, one automatic CI re-run per head.

### C.3 Agent count

`agents/` holds 12 files and `ROLES` has 12 entries, one to one. All are named `factory-<x>`:

1. spec-writer
2. spec-challenger
3. builder
4. fast-builder
5. simplifier
6. reviewer-security
7. reviewer-correctness
8. reviewer-code-quality
9. reviewer-ui-design (UI only)
10. reviewer-ux (UI only)
11. reviewer-accessibility (UI only)
12. approver

So "twelve agents" is true as a count of definitions, but "the twelve agents in them" is not accurate for the eight stages of a full job:

- A full job has 11 roles: 8 always, 3 only when the diff renders UI.
- The twelfth, `fast-builder`, is the only agent of a fast job and never runs in a full one (`roleInMode` in `core/roles.ts`).
- Suggested wording: "eleven agents in a full run, three of them only when the change touches rendered UI; a twelfth runs the opt-in fast path alone".

"UI" means the diff matches `DEFAULT_UI_PATTERNS`: `.tsx, .jsx, .vue, .svelte, .astro, .html, .htm`, style sheets, and images under `public/`, `static/` or `assets/`. Paths labeled tests never count.

A seventh UI-era reviewer (web platform) was removed and is not in the code today. An agent listing that still shows it is a stale installed copy.

Default models (`ROLES`): opus for spec-writer, builder, fast-builder, security and approver; sonnet for the rest. They are overridable per role with a model or a pool, and orch draws from the pool.

---

## D. "Who does what": verbatim sources

Everything below is present verbatim today unless noted.

**`README.md` line 8:**

> **Give Claude Code a backlog. Get verified merges.** `orch` takes a backlog of small tickets from the one queue of all your repositories through to verified merges on those where you enabled unattended merge. For each ticket, independent Claude Code sessions write a spec, build it in its own Git worktree, and review it. `orch` runs your repository's committed checks itself, waits for GitHub's required checks on the exact PR head, merges that head, and records a receipt of what it checked.

**`README.md` line 15:**

> Unattended, not unchecked.

**`README.md` line 17** (the bold label is "Who it's for:", with the colon inside the bold):

> **Who it's for:** a solo developer with GitHub repositories, Claude Code signed in, a backlog of tractable tickets, and checks they trust. You also need Node.js 24+, Git, and the GitHub CLI ([Install](#install)).

**`README.md` line 21:**

> **Off by default:** auto-merge is off for every repository until you turn it on for that repository in your own user config (`orch factory config merge enable`). Without it, `orch` still works a ticket up to a ready PR with CI passing, and the merge is yours. One ticket taken to a CI-passing PR is a complete first run.

**`README.md` line 30:**

> It builds itself: this repository's own tickets go through `orch`, from spec to verified merge, under the same gates as any other repository's. The dated baseline, with its definition and cut-off, is in [docs/metrics.md](docs/metrics.md#baseline).

**`README.md` lines 36 to 55**, section "What orch checks, and what it does not":

> The evidence is only as good as the repository's checks and its GitHub settings. Four things are kept apart:
>
> - **What `orch` executes.** The workflow: a one-shot CLI over one SQLite database decides which of eight stages, `spec` to `completed`, is legal next and validates every artifact; Claude Code changes state only through it [...]. The verification: the checks committed in `factory.json`, pinned to the commit. GitHub's result: the required checks for the exact PR head, which is the only head it merges. The evidence: the recorded merge and its receipt [...].
> - **What agents judge.** The spec, the reviews, and the approval are Claude Code sessions' judgments. `orch` checks that they exist, have the required structure, describe the verified commit, and that reviewers did not edit the code; it cannot check that they are right.
> - **What GitHub enforces.** The base branch's required checks, and its rule that a branch be up to date before it merges. With that rule the receipt says `prevented`; without it, `detected` [...].
> - **What a person decides.** Turning on unattended merge per repository, merging a PR that changes `.github/workflows/` or that the repository's own review check holds for a person [...], and the decisions in [What still needs a human](#what-still-needs-a-human).

(`[...]` marks Markdown links I cut.)

The four bold labels are exactly "What `orch` executes.", "What agents judge.", "What GitHub enforces." and "What a person decides." The outline's "orch executes, agents judge, GitHub enforces, a person decides" is a faithful compression.

**`CLAUDE.md` line 129:**

> Any rule that matters is enforced in TypeScript first and described in prose second.

**`docs/overview.md`, "Design principles":**

> - **Deterministic core, agentic edges.** Workflow rules live in TypeScript and are tested; prose for Claude describes them second. A stage completes only when its required artifact exists, validates, and describes the commit that is still HEAD.

> - **Merging is a person's decision, or an explicit opt-in.** The factory itself never merges and never force-pushes. [...]

**`docs/overview.md`, "Who decides what":**

> The split is the same in every part: rules that matter are TypeScript, checked in a database transaction; Claude sessions do the creative work and call the CLI.

**`README.md`, comparison table, the orch row:**
- who decides the steps: "code"
- who runs the checks: "`orch`, pinned to a commit, then GitHub"
- what stops a wrong merge: "code: exact-head merge, verified evidence"
- what runs unattended: "a backlog, to merged if opted in"

**`docs/operations.md`, "A real run: ticket 0370 to PR #296"** (useful for the receipt section):

> `prevented` means this repository's `main` requires a PR to be up to date before it merges, so the tree GitHub merged is the tree the checks ran on. On a repository without that rule the receipt says `detected`: the base could have moved between the check and the merge, and `orch` found out afterwards by comparing trees; a mismatch is recorded as an unverified merge and the ticket stays open.

---

## E. Two planes, in six sentences of fact

1. **The control plane is `orch`:** the CLI, the SQLite database, the gates, the foreground controller and an optional loopback dashboard (`docs/overview.md`, "Control plane and execution plane").
2. **The CLI is one-shot.** From `orch --help`: "it opens the shared SQLite database, performs one deterministic operation, prints the result, and exits."
3. **All state is one SQLite file, `orch.sqlite`, in the user's data directory**, never in a repository: `%LOCALAPPDATA%/orch` on Windows, `$XDG_DATA_HOME/orch` or `~/.local/share/orch` on Linux (`src/core/paths.ts`). Artifacts sit beside it under `jobs/<id>/artifacts/`.
4. **The execution plane is Claude Code:** the `/factory` skill, its subagents, and one isolated Git worktree per job.
5. **A session changes state only by calling `orch` commands.** Each call re-checks the transition, validates the artifact and binds it to HEAD; an artifact file counts only once registered, and its hash is checked again at every gate.
6. **The controller is a foreground command, not a daemon** (`orch start`, `orch do`, `orch resume`), one per repository.

More on the controller, if a seventh sentence is wanted. It takes the next ready ticket, launches one headless `claude -p "/factory <job>"`, waits for it to exit and re-reads the job row. In `ci` it reads GitHub itself because no agent is needed, then calls the one merge operation. Verbatim from the README: "The controller never performs a stage: it launches `/factory`, and the skill runs the stages by calling `orch`, whose gates decide." and "it is not a daemon: nothing keeps running after the command exits."

---

## F. Headline numbers, re-run today (2026-12-21)

A controller was running in another repository while I read (2 jobs unfinished), so the job totals have moved since the earlier report and may move again. The git numbers are for the local checkout at `8e49be1`.

| number | value today | command | means | does not mean |
| --- | --- | --- | --- | --- |
| Jobs finished | **491** (469 completed, 22 cancelled); 419 controller-run. Was 488 / 467 / 21 | `orch metrics`, line "Finished jobs" | job rows that reached an end state, across 10 repositories | not 491 merges or features; "completed" means PR ready with checks passing, before the merge |
| Share that is orch on itself | **379 of 491** (77%): 364 completed, 15 cancelled | `orch metrics --repo <orch checkout>`; `orch --json job list` grouped by repository | orch's own repository is most of the history | a second repository has 96 finished jobs; eight more have 16 between them (7, 2, 2, 1, 1, 1, 1, 1) |
| Creation to merge | **median 1.4 h, P90 9.2 h (433 of 469)**. Median was 1.5 h | `orch metrics`, line "Creation to merge" | wall clock from job creation to merge, for the 433 completed jobs with a recorded merge | not working time (includes waiting and the machine being off); not queue time before the job exists |
| Same, orch's repository only | median 1.6 h, P90 11.5 h (328 of 364) | `orch metrics --repo <orch checkout>` | as above | as above |
| Unattended completion | **335 of 419 (80.0%)** over the whole history. Was 333 of 416 | `orch metrics`, line "Unattended completion" | controller-run jobs that finished with no recorded person's action | not a current or rising rate; recent weeks are lower (see below) |
| Adjusted unattended | 335 of 393 (85.2%), 26 excluded | same output | excludes jobs whose every stop was a decision reserved for a person | do not quote alone |
| PR merges on orch's `main` from factory branches | **366 of 426 (85.9%)**; since 2026-11-22 local midnight, 311 of 323 (96.3%). Unchanged | `git log --first-parent --merges --format=%s main`, counting "Merge pull request" subjects and those from a `factory/` branch | PRs whose branch was a factory job branch | the other 60 were also Claude sessions, outside the factory's stages; not "machine versus hand-typed"; says nothing about quality |
| Merge commits on `main` | 429 first-parent merges, of which 426 are PR merges and 3 are plain branch merges | same | | |
| Commits and dates | **1,771 commits**, 2026-11-12 23:21 PST to 2026-12-17 17:38 PST (36 calendar days, a commit on every one). 815 are merge commits, 956 are not. 983 carry a Claude co-author trailer. 1,770 of 1,771 are under one author name | `git rev-list --count HEAD` (with `--merges`, `--no-merges`); `git log --format=%ad --date=short`; trailer grep | the pace of one person with agents | nearly half the count is merge commits |
| Decision records | **236** files in `docs/decisions/` | `ls docs/decisions/*.md` | every design choice has a dated reason | nothing about whether the choices were right |
| Delivered tickets | 425 | `orch metrics`, line "Delivered tickets" | tickets closed by a recorded merge | |
| Verification runs | 1,298, of which 170 failed | `orch metrics`, line "Verification runs" | runs orch executed itself | |

Unattended by finish week (UTC Monday), same command:

| week | unattended |
| --- | --- |
| 2026-11-16 | 7 of 11 |
| 2026-11-23 | 147 of 172 |
| 2026-11-30 | 80 of 93 |
| 2026-12-07 | 78 of 106 |
| 2026-12-14 | 20 of 33 |
| 2026-12-21 | 3 of 4 |

If the post uses the 80% figure, it needs "over the whole history" and its denominator, once.

Not re-run today; treat these as figures from the earlier reports: 37 of 37 regression records, 205 of 205 tree-compared merges, 433 jobs with a recorded merge (the "433 of 469" line above is consistent with it), and the hand-off timings.

Repository names: none appear in this brief except orch. Raw `orch metrics` output prints repository identities in several blocks, so any excerpt in a post needs those fragments cut.

---

## G. Terminology, caveats, and qualifiers that must stay

Terms:

- **Ticket and job.** A ticket is the request, in a local queue across all repositories. A job is one attempt at it. A ticket can have several jobs over time and one unfinished job at once.
- **Stage and status.** Stage is where a job is; status is what is happening there.
- **Completed versus merged.** A job is `completed` when its PR is ready and GitHub's required checks pass on the exact head. The merge is a separate recorded operation, and only a verified merge closes the ticket.
- **Controller.** The foreground `orch start`. The docs say "controller"; the event actor name is `orch-runner`.
- **Coordinator.** The main `/factory` session that launches the subagents and calls orch.
- **`factory.json`.** The repository's committed verification policy, read from the merge base, so a job cannot change the checks that judge it.
- **Authority, `local` or `ci`.** Who runs the full test suite. Under `ci`, orch runs the policy's fast checks locally and GitHub's required checks are the evidence for the suite.
- **Receipt.** The merge record orch writes into the PR description.
- **Assurance, `prevented` or `detected`.** `prevented` means the base branch requires an up-to-date head. `detected` means orch compared trees after the merge.
- **Readiness grade.** A to D, four facts, advice only; it gates nothing.
- **Sensitive changes.** Labeled for reviewers (tests, CI, policy, dependencies); labeling never blocks.
- **`needs-human`.** Where a job waits for a person's decision.

Qualifiers that must stay:

1. **Most jobs are orch working on itself:** 379 of 491 finished jobs. Say it once, as "it builds itself".
2. **Under `ci` authority the full suite ran on GitHub, not locally.** Locally orch ran four checks (typecheck, lint, format, build) and the regression pair on four test files. The builder's `build.md` says so in its own words.
3. **Auto-merge is off by default,** per repository, in the user's own config. Without it orch stops at a ready PR with CI passing.
4. **The evidence is only as good as the repository's checks and its GitHub settings.** "Assurance prevented" depends on a branch rule the owner set.
5. **Agents' judgments are checked for existence, structure and the commit they describe, not for being right.**
6. **0370 is a clean run:** one round, no CI repair, 56 minutes against a median of 1.4 h and a P90 of 9.2 h.
7. **Three minor review findings were left open.** "All six reviewers passed" is true; "no findings" is not.
8. **The fix did not make the grade true, only less wrong.** It is still a name heuristic, as the spec, the decision record and the PR's "Known limitations" all say.
9. **The run's stage order (reviews after CI) is the `ci`-authority order as of 2026-12-05.** orch's repository changed its pre-review checks on 2026-12-16.
10. **CI overlap was on during this run** (two tickets in flight). Avoid "one ticket at a time" as a statement about this morning.
11. **Model names in the record are aliases orch asked for,** not observed versions.
12. **Cost is not recorded;** "agent time" is session wall time.
13. **Mail is send-only.** orch has an SMTP client and no code that reads a mailbox (`src/integrations/mail.ts`; no IMAP or POP anywhere in `src/`). The mail for 0370 went out at 07:51:53 PST, 14 seconds after the merge was recorded. One clause is accurate: "and it mailed me the receipt".
14. **"No person stepped in"** is supported by the receipt's "Human decisions: None" and the absence of any dashboard or CLI human action in the event log. The person's actions were filing the ticket and having started the controller.

---

## H. Proposed visuals

### H.1 Timeline of the 0370 run (quantitative; the strongest opener figure)

A horizontal strip on a 0 to 56.5 minute axis from job creation, with the 9 h 53 m queue wait shown as a compressed, broken segment on the left. Three lanes.

Lane 1, stages (minutes from creation):

| segment | start | end | duration (min) |
| --- | --- | --- | --- |
| spec | 0.38 | 3.46 | 3.09 |
| build | 3.57 | 22.85 | 19.28 |
| simplify | 22.96 | 35.61 | 12.65 |
| pr (draft PR) | 36.07 | 36.39 | 0.31 |
| ci (pre-review) | 36.58 | 50.53 | 13.94 |
| review | 50.94 | 53.35 | 2.42 |
| approve | 53.47 | 54.90 | 1.43 |
| pr (delivery) | 55.06 | 55.21 | 0.15 |
| ci (delivery) | 55.42 | 55.51 | 0.09 |

Lane 2, Claude sessions:

| segment | start | end | duration |
| --- | --- | --- | --- |
| session 1 | 0.06 | 36.97 | 2,218 s (36.97 min) |
| no session (controller polling GitHub) | 36.97 | 50.57 | 13.60 min |
| session 2 | 50.57 | 55.99 | 328 s (5.47 min) |

Lane 3, things orch ran or did itself (markers and short bars):

| item | start | end |
| --- | --- | --- |
| verification run 807 (4 checks) | 13.06 | 15.96 |
| regression pair for 807 (red, then green) | 15.96 | 21.99 |
| verification run 808 (4 checks) | 26.46 | 29.36 |
| regression pair for 808 | 29.36 | 35.29 |
| PR #296 opened as a draft | 36.27 | |
| required checks green (7 of 7) | 50.51 | |
| job completed, PR marked ready | 55.51 | 55.55 |
| merged | 56.13 | |
| mail sent | 56.42 | |

Left annotation: filed 9:02 pm, 9 h 53 m in the queue. Right annotation: merged 7:51 am. Wall clock labels: 06:55:28 start, 07:51:36 merge (PST).

### H.2 The eight stages and who acts (conceptual)

A left-to-right strip of eight boxes in the canonical order, with a "who acts" row and an "orch requires" row under each.

| # | stage | who acts | orch's gate before the next stage |
| --- | --- | --- | --- |
| 1 | spec | spec-writer, then spec-challenger | required sections; challenger `VERDICT: PASS` for this exact spec |
| 2 | build | builder | clean tree; orch's own verification run passed for HEAD |
| 3 | simplify | simplifier, then builder | both files registered; verified again if HEAD moved |
| 4 | review | security, correctness, code-quality; plus ui-design, ux, accessibility when the diff renders UI (dashed boxes) | every verdict recorded against the verified HEAD; `BLOCKING: 0` |
| 5 | approve | approver | `DECISION: APPROVE` for the current HEAD |
| 6 | pr | orch (no agent) | only the approved commit is pushed; draft PR |
| 7 | ci | orch reads GitHub (no agent) | required checks passed on the exact PR head |
| 8 | completed | nobody | PR marked ready; then the merge, outside the stages |

Edges:
- **Rework:** from `review` to `build` on blocking findings, at most 3 rounds.
- **Repair:** from `ci` to `build` on failed checks, at most 2 repairs after 1 re-run per head.
- **Escalation:** from any stage to `needs-human`, drawn as a side box and labeled as the ninth entry in the code's list.

A small inset can show the `ci`-authority order that 0370 actually took: `spec, build, simplify, pr, ci, review, approve, pr, ci, completed`. Count labels: 11 agents in a full run (8 always, 3 UI-only); the fast builder is separate.

### H.3 Who does what (conceptual, four quadrants or four columns)

| orch executes | agents judge | GitHub enforces | a person decides |
| --- | --- | --- | --- |
| which stage is legal next | what the spec says | the base branch's required checks | turning on unattended merge, per repository |
| validating every artifact and binding it to a commit | the code and the commits | the rule that a branch be up to date before it merges | merging a PR that changes CI workflows |
| running the checks in `factory.json`, pinned to the commit | each review verdict | the merge itself and its merge commit | accepting a change to the verification policy |
| reading GitHub's verdict for the exact head; merging only that head | the approval | | deciding an escalation |
| the receipt | | | |

Caption source: the README's four labels. A footer line can quote the limit sentence: orch "cannot check that they are right."

### H.4 Optional: red on the base, green at HEAD (quantitative, small)

Two stacked bars of 234 tests each, same command, same four files:
- On base `33bf2b2`: 225 passed, 9 failed.
- At HEAD `45797fc`: 234 passed, 0 failed.

Durations 180.2 s and 175.0 s (run 808). If post 3 is to own this figure, skip it here and use one sentence.

---

## I. Linkability

- **The repository is public.** `git remote -v` gives `https://github.com/jonborchardt/orch.git`; `gh repo view` reports visibility PUBLIC. Link: `https://github.com/jonborchardt/orch`.
- **PR #296 is linkable:** `https://github.com/jonborchardt/orch/pull/296`, state MERGED, with the full receipt in its description. The PR description contains no local paths or addresses.
- **The repository's own write-up of this run** is at `docs/operations.md`, heading "A real run: ticket 0370 to PR #296" (anchor `#a-real-run-ticket-0370-to-pr-296`), and the README links to it.
- **The ticket has no public page.** `docs/operations.md` says: "The ticket queue is local SQLite, so there is no public ticket page; the public evidence is the PR, its checks, and the receipt in its description." The artifacts (`spec.md`, `build.md`, reviews, `decision.md`, regression logs) are local files, not in the repository or the PR, so excerpts from them can only be quoted, not linked.
- **The decision record the job wrote is in the repository:** `docs/decisions/2026-12-05-readiness-reports-three-facts.md`.

Key paths (relative to the orch repository): `README.md`, `CLAUDE.md`, `docs/overview.md`, `docs/workflow.md`, `docs/operations.md`, `src/core/workflow.ts`, `src/core/roles.ts`, `agents/`, `factory.json`. Job artifacts live outside the repository, under the user data directory at `jobs/job-2e3aa97b/artifacts/`.

---

## J. Validation pass on the finished draft (2026-12-21, evening PST)

Read-only pass against local `main` (`8e49be1`), PR #296, the job's artifacts and events, and the commands re-run. Corrections applied to the post unless marked.

Corrected:

1. **The simplifier's accepted finding.** The simplifier suggested one constant; the builder replaced the table with one small private function (`round-1/simplify.md`, Applied). The post now says "one small function".
2. **The mail is a status report, not the merge receipt.** It carries the merge commit and a time line (`src/ops/mail.ts`). This supersedes qualifier G.13's "it mailed me the receipt"; the post says "a status report".
3. **The receipt is written after the merge and the write can be refused** (recorded as `receipt.failed`, retried with `orch job receipt`; `src/ops/merge.ts`). Wording is now "after every merge it makes, orch writes a receipt", not "every merge ends with a receipt".
4. **The regression pair.** It runs only when the repository's policy has a `regression` block (opt-in; orch's has one). The red side is the changed test files from HEAD against the base commit's source, not a plain base checkout, which is why both sides count 234 tests. The post now says "orch's policy asks for it" and "against the base commit's source".
5. **`pr`, `ci` and `completed` have no subagent, but the coordinating session still calls orch there.** "orch alone" was wrong as a label; in 0370 both sessions span a `pr` pass. Figure and summary now say "no subagent".
6. **The receipt excerpt** also cuts "Test coverage changes" and the "Reviews" line; the lead-in now lists all four cuts.
7. **Model draw.** The hash decides only where a role has a pool; the default is one fixed model per role (`poolFor`, `src/core/roles.ts`). The post now says so.
8. **Bounds are defaults** (`maxRounds: 3`, `maxCiRepairs: 2`), configurable. The post now says "by default".

Not changed, to know:

- **Headline numbers moved the same evening** (a controller was still finishing jobs): 496 finished (473 completed, 23 cancelled); orch's own repository 381; a second repository 99; eight more 16; creation to merge median 1.5 h, P90 9.2 h (437 of 473); unattended 338 of 424 (79.7%); factory PR merges 366 of 426 on the local checkout. The post keeps its "as of December 21" snapshot because sibling posts quote the same snapshot; refresh all of them together before publishing.
- **"Used to be an A" is still inferred** (B.7).
- **"No daemon"** is true of the controller; `orch ui` and the opt-in recovery worker are long-running.
- **"The other 60 were Claude Code sessions too"** rests on commit co-author trailers, not a per-PR measurement.
- **The challenger being on a different model** is recorded for this run, not enforced.
- The first commit is November 12 in PST (November 13 UTC).

Follow-up, 2026-12-22 (author's decisions, no new facts):

- **The headline counts in the last section are now rounded on purpose** ("close to 500 jobs", "more than three quarters", "about an hour and a half" and "about nine hours", "about four in five", "about six in seven"). The exact snapshot stays in section F. The ticket 0370 figures stay exact. The "refresh all of them together" note above no longer applies to this post.
- **Wording now matches the notes above:** "the grade the ticket called an A" (B.7), "a foreground command, not a daemon" (E.6), and "the others carry Claude co-author trailers too" for the PR merges not from factory branches.

Confirmed verbatim: every README and `CLAUDE.md` quote, the ticket body, the spec, challenger, `build.md`, correctness-review and `decision.md` quotes, the receipt lines, and today's `orch init --check` grade block (the stale advice line still prints). The timeline figure's bars and data rows match the events to within 0.05 minutes.
