# Domain brief: "Evidence is executed, never claimed" (orch series, post 4)

As of 2026-12-22T03:49Z (2026-12-21 local). Code read at orch `main` 8e49be1 (2026-12-17), which is also the installed build. A controller was running while I counted (2 of 493 jobs `running`), so the counts can still move by a few.

Marks: **[read]** file or `git show`; **[ran]** command output today; **[not rechecked]** carried from the earlier report.

---

## 1. Strongest story, and what is wrong or stale in the outline

**Lead with the 0370 red and green logs.** One command, four test files orch chose, run on two trees three minutes apart: 9 failed of 234 on the base, 234 passed at HEAD. The headline failing assertion is a test about orch crediting a repository with tests it does not run (`expected 'grade     B (3/4)' to be 'grade     C (2/4)'`). Second beat: 0474, where the gate said `not-red` twice and nothing in orch could wave it through.

**Corrections to the outline and the earlier report:**

1. **"Run twice six minutes apart" is wrong.** Red started 07:24:52 and green 07:27:52 local, three minutes apart. Six minutes is the cost of the pair. The pair ran twice in the job (regression records 20 and 21), once per head.
2. **"The red failures are assertion failures, not import errors" is wrong.** Of the 9 red failures in run 808:
   - 5 are `AssertionError`.
   - 1 is a testing-library `Error: expect(element).toHaveTextContent()`.
   - 3 are `TypeError`. Two of those are `TypeError: localTests is not a function`: HEAD's test calls a function the base does not have.
   - The test named for the ticket, "does not credit typecheck, lint, format:check, and build as local tests (ticket 0370)", fails on the base by that `TypeError`, not by an assertion. Do not present it as an assertion failure.
   - The `grade B (3/4)` to `grade C (2/4)` line is a real behavior assertion (`tests/init.test.ts:494`) and is safe as the headline.
   - This is the documented ceiling ("any non-zero exit at the base is red") showing up inside the showcase run. I recommend saying so.
3. **205 of 205 is now 208 of 208** compared merges. 224 without comparison is unchanged.
4. **88 records is now 93** (90 `passed`, 2 `not-red`, 1 `not-green`). "37 of 37" still holds.
5. **"No other repository has a regression record" went stale today.** A second repository got its first one: one bug job, record `passed`, merged 2026-12-22T02:22Z. 24 bug-fix jobs merged outside orch still have none (23 in the second repository, 1 in a third).
6. **"Run 807 could not be cited" is a counterfactual.** No refusal happened in that job.
   - Run 807 was valid evidence for `77b1b14` and was used: build completed on it.
   - The simplify commit `45797fc` (one file, +5/-7) moved HEAD, so simplify and everything after needed run 808.
   - Had anyone cited 807, the gate's reason would have been `it ran at 77b1b14, HEAD is 45797fc`.
   - Write "807 stopped being evidence the moment HEAD moved", not "orch refused 807".
7. **0370 predates two-tier CI.** On 2026-12-05 the policy had no `preReviewChecks`, and the full suite (7 required checks) passed on `45797fc` before review. Today reviewers judge a commit only the `fast` check has run on, and the full suite gates the merge. Keep the 0370 story and today's `factory.json` from blurring.
8. **"By a person" for the 0474 reclassification is not in the record.** The `ticket.reclassified` event has `actor: null`, as does every reclassification event I looked at. The decision's claim that the history records "who made it" is stale against the data. The record supports this much: the job escalated, the type changed 14 minutes later, and a dashboard resume followed with the named choice. Ask Jon to confirm he typed the command, then write "I".
9. **"The one way past is a person changing the ticket type" needs three qualifiers:**
   - a job whose every changed path is `*.md` records `exempt` and passes;
   - the gate exists only where the policy sets `verification.regression`, and only for tickets typed `bug`;
   - no code stops an agent from running `orch ticket edit --type` (prose-only rule, per the decision itself).
10. **"Until the morning of 2026-11-13" is right in local time.** Commit `930d450`, 2026-11-13 09:37 -0800 (17:37Z), "Phase 5B: executed verification evidence, sensitive-change policy, integration safety". It added `src/ops/verify.ts` and the decision 41 text.
11. **All 40 `detected` merges are in orch, from 2026-12-01T02:00Z to 2026-12-05T03:10Z.** Every orch merge from later on 12-05 is `prevented`. So orch's `main` began requiring an up-to-date head on about 2026-12-05. That is inferred from the records, not read from GitHub settings. 0370 merged on the first `prevented` day.
12. **Minor doc drift.** The workflow decision says the check sits "after `head-changed` and before `not-authorized`". That is still true, with `awaiting-acceptance` and `human-review-required` now around it.

---

## 2. Verified facts

### 2.1 `factory.json` today [read: `factory.json`, whole file, 13 lines]

```json
{
  "verification": {
    "authority": "ci",
    "preReviewChecks": ["fast"],
    "commands": [
      { "id": "typecheck", "command": "npm", "args": ["run", "typecheck"], "required": true },
      { "id": "lint", "command": "npm", "args": ["run", "lint"], "required": true },
      { "id": "format", "command": "npm", "args": ["run", "format:check"], "required": true },
      { "id": "build", "command": "npm", "args": ["run", "build"], "required": true }
    ],
    "regression": { "command": "npx", "args": ["vitest", "run"], "timeoutMs": 1800000 }
  }
}
```

Still authority `ci` with `preReviewChecks`. History is eight commits [ran: `git log -- factory.json`]:

| commit | date | change |
| --- | --- | --- |
| `930d450` | 2026-11-13 | first version |
| `d378e0c` | 2026-11-22 | authority `ci` |
| `ae737f8` | 2026-11-30 | `regression` block |
| `071ae8e` | 2026-12-14 | local authority with affected tests |
| `0a42632`, `20ff5fa` | 2026-12-15 | timeouts raised |
| `a0117f8` | 2026-12-16 | back to `ci` |
| `3585bde` | 2026-12-16 | `preReviewChecks: ["fast"]` |

**Qualifier (c), verified.**
- orch runs four checks locally (typecheck, lint, format, build) plus the regression pair for bug tickets. The 0370 receipt's "Verification checks" lists exactly those four. [ran]
- The test suite's evidence is GitHub's verdict for the exact head. In 0370 that was 7 required checks (`check`, `windows (1/6)` to `windows (6/6)`) observed `passing` for head `45797fc` at 2026-12-05T15:45:58Z. [ran: `ci.observed` event]
- `docs/workflow.md:1520-1521` [read]: "`ci`: GitHub CI is the one full test run. The policy's commands are only the fast checks (for example typecheck, lint, format, build), and `orch verify` runs exactly those."
- `docs/workflow.md:1573-1575` [read]: "Test counts are read only from local checks. A repository under `ci` whose policy runs no local test check (this one) records no counts, so a drop in how many tests run is not covered locally; only CI and the reviewers see it."
- `docs/workflow.md:1545-1546` [read]: "orch cannot tell whether the required checks run the full suite; that stays the repository's responsibility".
- Two tiers today [read: `.github/workflows/fast.yml`, `ci.yml`, `docs/workflow.md:1529-1536`]: the `fast` check runs typecheck, lint, format, build and `npx vitest run --changed <base sha> --passWithNoTests`. The full suite skips draft PRs and runs once the PR is marked ready, and on push to `main`.
- Decision `2026-12-16-two-tier-github-ci.md:49` [read]: "The full suite is skipped before review: reviewers judge a commit only the fast tier tested."

### 2.2 Decisions 41 and 37 [read]

`docs/decisions/041-verification-is-executed-by-orch-from-a-policy.md`, title "41. Verification is executed by orch, from a policy the job did not write (Phase 5B)":

> `build.md` used to be the only record that tests ran. `orch verify` now runs the checks itself and records a run (`verification_runs`) with every expected check rowed as `pending` before the first one starts (`verification_checks`), so a crash leaves an obviously incomplete run.

> The effective policy is read from the merge base of the job branch and the base branch, which the job cannot have authored; a human can replace it per job through the dashboard (`accept-policy`, snapshotted in `jobs.policy`). No policy means `configuration-required`, and the gates stay shut: inventing checks or passing by default would make the evidence worthless.

> Validity (`runInvalidReason`) is recomputed at every gate from HEAD, the tree hash, the dirty list, the policy fingerprint, and the check rows; HEAD alone is not trusted because the same commit can carry a different tree only through uncommitted files, which is why a dirty worktree is refused outright rather than recorded.

`docs/decisions/037-evidence-is-pinned-to-a-commit.md`, title "37. Evidence is pinned to a commit (Phase 5A audit)":

> Reviews used to be recorded against "the worktree" [...] That left three holes: reviewers could read different commits while the builder kept committing, a commit after the last verdict was still accepted, and a dirty file whose _content_ changed between reviewers kept the same fingerprint.

> Stage completion also re-hashes the artifacts it depends on, so a file edited after registration is not evidence.

> The remaining gap is a conflict resolution inside a base-integration merge commit, which is accepted as a merge.

The repository's own summary, `CLAUDE.md:134-138` [read]: "Evidence is Git-bound and executed, never claimed." and "Gates recompute validity from `core/verification.ts`; never add a flag that skips one."

**What `build.md` was before** [ran: `git show 930d450^:agents/factory-builder.md`]: the builder was told to "Run the project's validation" and write `build.md` with mandatory headings `Summary` and `Validation`: "Paste real command output tails as evidence; a reviewer will rerun them." There is no single canonical sentence. The pre-11-13 evidence was a `Validation` section an agent pasted. If the post needs "the sentence", it has to be quoted from a real early `build.md`, which I did not look for.

### 2.3 How the policy is chosen

- **Code** [read: `effectivePolicy`, `src/ops/verify.ts:180-209`]:
  - merge base = `git merge-base <baseRef> HEAD`;
  - policy = `git show <mergeBase>:factory.json` (`policyAt`, line 168), unless a human-accepted snapshot is on the job (`job.policy`, source `authorized`);
  - an absent file parses as zero commands;
  - HEAD's file is read only to compute a diff. A reordering counts as a change because it changes the fingerprint.
- **Docs** `docs/workflow.md:1489-1496` [read]:

> **Trusted baseline.** The effective policy is the `factory.json` at the merge base of the job branch and its base branch: code the job did not write. A job editing its own `factory.json` changes nothing by itself; `orch verify` keeps running the baseline, the plan reports `policy.authorization: required`, `approve` and delivery are refused, and a human can accept the proposed file from the dashboard (**Accept verification policy**), which snapshots it on the job (`jobs.policy`) and makes every earlier run stale. A repository with no policy at the baseline gets `configuration-required`: the gate stays closed until a policy exists on the base branch or a proposed one is accepted. Nothing is invented.

- **Command rules** `docs/workflow.md:1468-1472` [read]:

> `command` is an executable name resolved on `PATH` (no paths, no shell strings); `args` is an array; `cwd` is relative to the worktree and must resolve inside it (links out are refused); `required` defaults to true; `timeoutMs` defaults to ten minutes. Checks run in order and stop at the first failed required one. Nothing from job titles, descriptions, issues, or the dashboard is ever executed.

- **Refusal when a job edits the policy** [read: `requireAuthorizedPolicy`, `src/ops/gates.ts:209-218`]: "`<what>` is refused: the worktree's factory.json changes the verification policy (added: ...; removed: ...; modified: ...). A human must accept it (dashboard: accept-policy) or the change must be reverted."
- **No-policy hint** [read: `src/ops/verify.ts:648-649`]: "No verification policy: add a factory.json to the repository base branch (orch init, review, commit, push), or propose one in the worktree for a human to accept."
- **Parsing is strict** [read: `parsePolicy`, `src/core/verification.ts:88`]: unknown keys fail.
- **Fingerprint** [read: `policyFingerprint`, `src/core/verification.ts:343`]: first 16 hex characters of SHA-256 over the canonical policy.
- **Counts** [ran]: 8 `policy.authorized` events on 7 jobs. 3 recorded `gate.refused` events are this policy refusal.

### 2.4 What makes a run valid at a gate

`runInvalidReason`, `src/core/verification.ts:434-446` [read], verbatim:

```ts
export function runInvalidReason(run: RunEvidence, now: Snapshot): string | null {
  if (run.status === 'running') return 'the run did not finish';
  if (run.status === 'interrupted') return 'the run was interrupted';
  if (run.status === 'failed') return 'a required check failed';
  if (run.completedAt === null) return 'the run has no completion time';
  if (now.dirty.length > 0) return `the worktree has uncommitted changes (${now.dirty[0] ?? ''})`;
  if (run.head !== now.head)
    return `it ran at ${run.head.slice(0, 7)}, HEAD is ${now.head.slice(0, 7)}`;
  if (run.tree !== now.tree) return 'the tree differs from the one verified';
  if (run.configFingerprint !== now.configFingerprint) return 'the verification policy changed';
  // A run is `passed` only when every check the policy of that fingerprint required passed.
  return null;
}
```

- Fields compared: run status, completion time, dirty list, HEAD, tree hash, policy fingerprint.
- Caller: `verificationStatus`, `src/ops/verify.ts:310`. It judges only the latest run, then adds the regression gate.
- Gate message [read: `requireVerified`, `src/ops/gates.ts:197-199`]: "No valid verification run for HEAD `<sha7>` (`<what>`): `<reason>`. Run orch verify `<job>`."
- `orch verify` refuses a dirty tree before running [read: `src/ops/verify.ts:618`, `src/ops/tree.ts:38`]: "Worktree has uncommitted changes (`<files>`); verification covers committed snapshots only. Commit first."
- The artifact-side refusal, with 5 real instances on 4 orch jobs [ran] (`src/ops/gates.ts:801-802`), for example: "HEAD is 3d04703 but build.md describe c99efa4; the implementation changed since that evidence was collected. Record it again."
- `gate.refused` events exist only since 2026-12-08: 81 in total, none of them the "No valid verification run" message. [ran] So there is no recorded case of an agent citing a stale run and being refused. The recorded refusals are the build.md kind.

**Runs 807 and 808 in job-2e3aa97b (ticket 0370, 2026-12-05 UTC)** [ran: `orch job events job-2e3aa97b --json`; `git log`]:

| | run 807 | run 808 |
| --- | --- | --- |
| HEAD | `77b1b14` (build commit) | `45797fc` (simplify commit: one file, `src/core/readiness.ts`, +5/-7) |
| policy fingerprint | `c1478dbcf091e055` | `c1478dbcf091e055` |
| checks | typecheck, lint, format, build | same |
| started to completed | 15:08:31 to 15:11:25 (2 m 54 s) | 15:21:55 to 15:24:49 (2 m 54 s) |
| regression record | 20, `passed`, 15:17:27 | 21, `passed`, 15:30:45 |
| what it let complete | build, 15:18:18 | simplify, 15:31:04, then pr, ci, review, approve, merge |

Run 808's check durations from the receipt: typecheck 37.8 s, lint 99.8 s, format 23.5 s, build 12.0 s.

Whole history: 1,291 `verification.completed` events, 170 not `passed` (13%). [ran] The earlier report's 1,295 runs and 101 flaky flags are [not rechecked].

### 2.5 The regression gate

**How the red tree is built** [read: `runRegression`, `src/ops/verify.ts:1013-1079`; `regressionPlan`, `src/core/verification.ts:600-610`; `revertToBase` and `restoreHead`, `src/git/worktree.ts:126-141`; `src/core/sensitive.ts:44`].

Order of operations:

1. The policy's checks must pass first (`runPolicy`, line 825). Everything runs under the machine-wide verify lock, in the job's worktree.
2. The gate applies only if the effective policy has `regression`, the job has a ticket, and the ticket's type is `bug`. The type is read live.
3. Changes are `git diff` from merge base to HEAD.
4. If every changed path ends in `.md`, record `exempt`. Nothing runs.
5. **Tests orch picks:** changed paths with status added or modified (renames do not count) whose path matches the `tests` pattern:
   `/(\.(test|spec)\.[^/]+$|(^|\/)(tests?|__tests__|spec|e2e)\/|(^|\/)test_[^/]*\.py$|_test\.(py|go|rs)$|_spec\.rb$)/`
   "Test file" is decided by path alone. Anything under `tests/` counts, including helpers and fixtures.
6. If there are none, record `no-tests`. Nothing runs.
7. The command is the policy's `regression` command with those paths appended to `args`. It is the same command on both sides.
8. **Red:** every changed path that is not `tests`-kind goes back to the merge base. Modified and deleted files are checked out from the base; added files are removed. Rename detection is off, so both sides of a rename are handled. All `tests`-kind paths stay at HEAD. The command must exit non-zero.
9. HEAD is restored in a `finally`. If the worktree is not clean at the same HEAD afterwards, `orch verify` throws.
10. If red exited 0, record `not-red` and stop. **Green is not run.**
11. **Green:** the same command at HEAD. Exit 0 records `passed`, anything else `not-green`.

Statuses [read: `src/core/verification.ts:579`]: `'passed' | 'not-red' | 'not-green' | 'no-tests' | 'exempt'`.

The record is bound to HEAD, tree, merge base, and policy fingerprint [read: `regressionRefusal`, `src/ops/verify.ts:363-379`]. A null merge base matches no record, so it refuses.

`regressionReason`, `src/core/verification.ts:585-593` [read], verbatim, 9 lines:

```ts
export function regressionReason(status: RegressionStatus | null): string | null {
  const why = {
    'not-red': 'the test passed at the base (not red)',
    'not-green': 'the test failed at HEAD',
    'no-tests': 'no test file changed',
  } as const;
  if (status === 'passed' || status === 'exempt') return null;
  return `bug-fix regression: ${status === null ? 'no regression run for this head' : why[status]}`;
}
```

What `orch verify` tells the builder on a refusal [read: `src/ops/verify.ts:853-856`, `src/core/verification.ts:217-223`]: "The checks passed, but `<reason>`; see `<logs>`. Add a test that fails on the merge base and passes with the fix, commit, and run orch verify again. If the defect cannot fail deterministically (flaky, load-dependent), escalate the job: a person, never an agent, runs orch ticket edit `<key>` --type chore; a red obtained by chance (retrying until the test fails) is not accepted as evidence."

Decision `2026-11-25-bug-regression-evidence` [read], sentences to quote:

> **orch picks the tests.** The files the job added or modified since the merge base that `src/core/sensitive.ts` labels `tests` (renames do not count). No agent names them, so an agent cannot point the gate at a test that proves nothing.

> **Red in the job's worktree.** After the policy passes, under the verify lock, orch reverts every non-test change to the merge base (restoring modified and deleted files, removing added ones), runs the tests (they must fail), restores HEAD, and runs them again (they must pass).

> **Ceiling: any non-zero exit at the base is red.** A test that cannot even import code the base lacks counts as red. Telling "failed an assertion" from "failed to load" would need a per-runner parser; reviewers see the red log.

`docs/workflow.md:1707-1709` [read] is blunter: "Any non-zero exit at the base counts as red, including a test that cannot import code the base lacks; such a red does not show the bug, so a reviewer should not accept it."

**The 0370 trees** [ran: `git diff --name-status 33bf2b2 45797fc`]. Merge base `33bf2b2`, 10 changed paths:

- Kept at HEAD on the red side (4, and these are the tests run): `tests/init.test.ts`, `tests/readiness.test.ts`, `tests/server-readiness.test.ts`, `web/src/App.test.tsx`.
- Reverted to base on the red side (5 modified): `README.md`, `src/cli/init.ts`, `src/core/readiness.ts`, `src/ops/init.ts`, `web/src/Actions.tsx`.
- Removed on the red side (1 added): a new decision record under `docs/decisions/`.

**The logs** [ran: the job's artifact directory, `verification/808/regression-red.log` and `regression-green.log`; ANSI and paths stripped]. Each log also has a `cwd:` line holding a local path. Drop it.

Red, 242 lines in the file:

```text
# orch verify: regression-red
command: ["npx","vitest","run","tests/init.test.ts","tests/readiness.test.ts","tests/server-readiness.test.ts","web/src/App.test.tsx"]
status: failed  exit: 1  signal: null  duration: 180165ms

 ❯ tests/readiness.test.ts (12 tests | 5 failed) 1790ms
   ❯ gradeReadiness (7)
     × never counts an unknown fact as met, names it, and gives one advice line per unmet fact 23ms
     × reports each fact as its own entry with its own state 4ms
     × excludes every unknown fact from met, and blames GitHub only for the GitHub facts 2ms
     × does not credit typecheck, lint, format:check, and build as local tests (ticket 0370) 2ms
     × knows local tests only from a whole "test" token in a required check 1ms
 ❯ tests/server-readiness.test.ts (2 tests | 1 failed) 4517ms
   ❯ readiness route (2)
     × returns the grade for the job's repository and base branch 1709ms
 ❯ tests/init.test.ts (31 tests | 2 failed) 127411ms
   ❯ orch init --check: readiness grade (advice, never the exit code) (3)
     × grades a ready repository with a non-GitHub origin without running gh, and exits 0 at D 3705ms
     × prints the grade line, one line per fact, and the advice for each unmet fact, from GitHub for a github.com origin 4668ms
 ❯ web/src/App.test.tsx (189 tests | 1 failed) 171208ms
   ❯ PR phase, Merge, and Refresh PR (15)
     × Merge shows the readiness grade, fetched when the dialog opens, as advice 575ms

 Test Files  4 failed (4)
      Tests  9 failed | 225 passed (234)
   Start at  07:24:52
   Duration  177.96s (tests 97%, import 2%, environment 1%)
```

The assertion to show (stderr of the same file):

```text
 FAIL  tests/init.test.ts > orch init --check: readiness grade (advice, never the exit code) > prints the grade line, one line per fact, and the advice for each unmet fact, from GitHub for a github.com origin
AssertionError: expected 'grade     B (3/4)' to be 'grade     C (2/4)' // Object.is equality

Expected: "grade     C (2/4)"
Received: "grade     B (3/4)"

 ❯ tests/init.test.ts:494:23
```

The other kind, for the caveat:

```text
 FAIL  tests/readiness.test.ts > gradeReadiness > does not credit typecheck, lint, format:check, and build as local tests (ticket 0370)
TypeError: localTests is not a function
 ❯ tests/readiness.test.ts:104:24
```

Green, 21 lines in the file:

```text
# orch verify: regression-green
command: ["npx","vitest","run","tests/init.test.ts","tests/readiness.test.ts","tests/server-readiness.test.ts","web/src/App.test.tsx"]
status: passed  exit: 0  signal: null  duration: 175023ms

 Test Files  4 passed (4)
      Tests  234 passed (234)
   Start at  07:27:52
   Duration  172.83s (tests 97%, import 1%, environment 1%)
```

- Confirmed: same command line on both sides. 9 failed and 225 passed of 234 on the base. 234 passed at HEAD. 180.2 s and 175.0 s.
- Run 807's pair gave the same counts (red 185.0 s, green 176.6 s).
- The Vitest clock is local time (UTC-8).

**Recount** [ran: one pass over all 493 jobs' events]:

| measure | value |
| --- | --- |
| regression records | 93 (ids 1 to 93) |
| by status | 90 `passed`, 2 `not-red`, 1 `not-green`, 0 `no-tests`, 0 `exempt` |
| by repository | orch 92 (89 / 2 / 1); a second repository 1 (`passed`, 2026-12-22T02:05Z) |
| jobs carrying records | 40: 37 merged orch bug jobs, 0474 (now a chore), 1 merged bug job in a second repository, 1 orch job still running |
| first record | 2026-11-30T23:12:27Z |
| records per job | 1 on 10 jobs, 2 on 15, 3 on 9, 4 on 4, 5 on 2 |

- **37 of 37 (qualifier b).** These are orch jobs whose ticket is typed `bug` today and which merged after the first record. All 37 end on `passed`, all 37 merged `verified: true`, and none has zero records. Merges run from 2026-11-30T23:48Z to 2026-12-17T17:25Z. This is orch's own repository only.
- The two non-passing sequences:
  - 0488: `passed`, `not-green`, `passed` (records 70 to 72), merged.
  - 0474: `not-red`, `not-red` (records 53 and 54), reclassified.
- Outside orch: 25 bug-fix jobs merged over all time in two repositories (24 and 1). One has a regression record.
- The earlier claim that the second repository's policy gained a `regression` block around 2026-12-09/10 is [not rechecked]. Today's first record there is consistent with it.
- "11 of 11" from `docs/completion.md` is [not rechecked].

### 2.6 Ticket 0474 [ran: `orch job events job-af81a64f --json`, `orch ticket history 474 --json`, `orch ticket show 474`, the job's `verification/1087/regression-red.log`]

The ticket was filed by a builder agent from another job. Title: "CI windows (3/6): beforeAll hooks hit the 60 s hook timeout under shard load, in a different Git-heavy file each attempt".

The fix commit `9dbbb76` changed three paths:
- `tests/run-fixture.ts` (tests-kind, kept at HEAD on the red side);
- `tests/vitest-config.test.ts` (tests-kind, kept at HEAD);
- `vitest.config.ts` (test-config, reverted to base).

Timeline, all 2026-12-11 UTC:

| time | event |
| --- | --- |
| 13:55:55 | job created |
| 15:08:35 to 15:12:03 | run 1086 at `9dbbb76`, checks passed |
| 15:12:15 | regression record 53: `not-red` |
| 15:12:34 to 15:15:56 | run 1087, same head, checks passed |
| 15:16:05 | regression record 54: `not-red` |
| 15:17:23 | `job.blocked` from build (needs-human), reason below |
| 15:31:35 | `ticket.reclassified`, type `bug` to `chore`, `actor: null` |
| 15:50:04 | `job.resumed` by `dashboard`, to build, choice below |
| 17:10:54 to 17:15:08 | run 1089 at the new head `5a70676`, passed; no regression record, since the ticket is no longer a bug |
| 17:31:18 | merged, PR #369, `verified: true`, trees match, `prevented` |

The `not-red` log (run 1087): command `["npx","vitest","run","tests/run-fixture.ts","tests/vitest-config.test.ts"]`, `status: passed  exit: 0`, duration 9195 ms, "Test Files 1 passed (1) / Tests 2 passed (2)". No green log exists, because green is not run after a `not-red`.

Escalation reason, verbatim:

> The bug-regression gate cannot go red for this ticket: the defect (afterAll reading an unset beta) and its fix are both in tests/run-fixture.ts, a test-kind file the gate keeps at HEAD when it builds the base tree, so the new test passes there (orch verify run 1087 at 9dbbb76: checks passed, regression not-red). The hook-timeout half is load-dependent and has no deterministic red either. The fix is committed (9dbbb76, not pushed). A person decides: run `orch ticket edit 0474 --type chore`, then resume at build so the committed fix goes on to review and CI.

The two choices offered:
- "After `orch ticket edit 0474 --type chore`: continue with the committed fix"
- "Stop this job and return 0474 to the queue"

The first was taken.

The receipt's "Human decisions" section carries the block reason and "resumed to build by dashboard". The reclassification itself is in the ticket's history, not the receipt.

Reclassifications away from `bug`, whole history: two tickets, 0018 (to feature, 2026-11-25, before the gate) and 0474. [ran earlier today over 532 tickets; I checked the two newer tickets, neither reclassified; not re-run in full]

Decision sentences [read]:

- `2026-11-25-bug-regression-evidence`: "**No waiver flag.** A flag would be one more way past a gate for an agent under pressure. A bug that truly cannot have a test is a human's call: reclassify the ticket (`orch ticket edit <key> --type chore`), which lifts the gate at once and is recorded in the ticket's history. Agents never reclassify; a job that cannot add the test escalates through `needs-human`. That agents never reclassify is enforced by the skill and agent instructions only: no code check refuses `orch ticket edit --type` while a job holds the ticket. The gate itself is enforced in code."
- `2026-12-01-intermittent-defects-are-reclassified`: "**The no-waiver rule is kept.** There is still no flag, command, or record that lets a bug job complete without a `passed` or `exempt` regression record. A red obtained by chance, by rerunning until the test happens to fail, is never shown as a regression pass and is never evidence. Agents never reclassify or mark a ticket."
- Same file, on what the reclassified ticket then proves: "A reclassified ticket carries no regression evidence. Its job passed the repository's verification policy at the verified commit, and nothing more: no test was shown to fail before the fix, so nothing shows the defect is gone or that it cannot return. What is recorded is the human decision".
- Same file, the declined alternatives: a `statistical` evidence kind (N runs each side), and a ticket marker routing to it. Declined because "N idle runs at the base would record no failure" for the real cases, and because "a bug ticket with a weaker kind of proof would read as more than it is."

### 2.7 Workflow changes need a human merge

Decision `2026-11-22-workflow-changes-need-a-human-merge` [read]:

> **Decision.** `mergeDecision` (`core/workflow.ts`) blocks with `workflow-changed` when the PR touches `.github/workflows/` and the merge is not a human's dashboard click (`MergeFacts.changesWorkflows && !byHuman`). [...] so `mergeRepos` does not lift it [...] The rule applies to every repository, whatever its verification authority.

> **Why (security).** GitHub runs the workflow as it exists on the PR branch, so a job can change the very checks that judge it: drop the test step, mark a job `continue-on-error`, or skip a path, and the verdict that completes the job and allows the merge comes back green. Under `verification.authority: "ci"` that verdict is the only test run, and with `mergeRepos` enabled nobody would look before the merge. Requiring a human click for exactly these files keeps the judge out of the defendant's hands without blocking any other change.

> `changesWorkflows` can only add a block, so a local check OR-ed in never stops an attacker who controls `.git` (they make it say "no change")

> **Exception to decision 042.** Decision 042 keeps sensitive paths (CI among them) labelled, not blocked, with reviewers as the control. This is the one place a path blocks, and only at merge authorization

> **Left out.** Package scripts, test configuration, and other CI files (existing review covers them), the `compare` API, retries, and any opt-out.

`touchesWorkflows`, `src/core/workflow.ts:1522-1531` [read], verbatim (the earlier report's version was reflowed):

```ts
export function touchesWorkflows(paths: readonly string[]): boolean {
  return paths.some((p) => {
    const n = p
      .split('\\')
      .join('/')
      .replace(/^\.\/+/, '')
      .toLowerCase();
    return n.startsWith('.github/workflows/') || n === '.github/workflows' || n === '.github';
  });
}
```

Its comment: the bare `.github` and `.github/workflows` cases are "how a symlink or gitlink that replaces either directory appears in a PR's file list".

- **Where the file list comes from** [read: `src/ops/merge.ts:352`, `:398-405`; the decision]: GitHub's list for the PR (`gh api repos/<owner>/<name>/pulls/<n>/files --paginate --slurp`), "never from the local clone". Both `filename` and a rename's `previous_filename` are matched. The list is read before the PR read that the decision judges.
- **Fail closed** [read: `changesWorkflows`, `src/ops/merge.ts:399`]: `if (files === null || pr.changedFiles === null || files.length !== pr.changedFiles) return true;`. That covers a failed call, no `changedFiles` count, and a list length that differs from the count (GitHub's 3,000-file cap, truncated pagination, a list still being computed).
- **Block text** [read: `src/core/workflow.ts:1639-1640`]: "the PR changes .github/workflows/ (or that could not be checked), which decides what CI runs; only a human merges it (Merge on the dashboard)".
- **Residuals the decision admits:** a head moved "away and back between the files read and the merge", and GitHub computing the file list asynchronously.
- **Count** [ran]: 9 `runner.stopped` events with code `workflow-changed` on 5 jobs. 4 jobs are in orch (2026-11-23, and three on 2026-12-17), and 1 is in a second repository (2026-11-28/29). 4 of the 5 were then merged by a dashboard click, all `verified: true`. 1 was not merged.
- **Related cost under `ci`** (`2026-11-22-ci-authoritative-verification.md:37-39`) [read]: "under `ci` the pre-review pass runs the unreviewed branch's workflows and tests with the repository's Actions secrets and its `GITHUB_TOKEN`; a changed workflow or test can read them before anyone has looked." The rule stops the merge. It does not stop the changed workflow from running.

### 2.8 The merge

**Command** [read: `mergePr`, `src/integrations/github.ts:461-462`]: `gh pr merge <url> --merge --match-head-commit <ciHead>`.

`docs/workflow.md:1203-1206`: "a merge commit GitHub refuses if the head moved. There is no `--admin`, `--auto`, squash, rebase, or branch deletion, so branch protection decides".

**Sequence** [read: `look` and `act` in `src/ops/merge.ts:344-378`, `:806-830`, `:479-496`; `mergeDecision`, `src/core/workflow.ts:1588-1691`]:

1. Read the PR's file list from GitHub.
2. Read the PR: state, draft, head, mergeability, `changedFiles`.
3. Read GitHub's compare `base...ciHead`. `behind_by` 0 means the verified head contains the base's current tip.
4. `mergeDecision` runs, pure, in this order: own PR, job completed, already merged (record only), completed by CI, CI evidence exists, not superseded, PR open, not draft, head equals `ciHead` (else `head-changed`), acceptance items, `workflow-changed`, `human-review-required`, `not-authorized`, conflict, mergeable, base contained (else `base-moved`: integrate the base and reopen the job into `pr`, so CI runs on the new head), then `merge`.
5. `gh pr merge --merge --match-head-commit <ciHead>`.
6. Read the PR again. The merge counts only if GitHub says MERGED, whatever gh's exit status was.
7. Read the verified head's commit and the merge commit from GitHub (`git/commits/<sha>`) and compare their `tree` hashes.
8. Read the base branch's rules. An up-to-date requirement (classic `strict`, or a ruleset with strict required checks or a merge queue) gives `prevented`. Anything else, or unreadable rules, gives `detected`.
9. Record the merge and the ticket's completion in one transaction. The first evidence for a merge commit is final.

Decision `2026-11-29-merged-tree-is-compared` [read]:

> **Why.** `--match-head-commit` pins only the head, so the base can move between the compare and the merge, and GitHub then merges a tree no check ran on. orch cannot close that window without a queue, lock, or polling, which are out of bounds; it can prove after the fact whether the merged tree is the checked one, and say which protection applied, claiming no more than it read.

> A transient read failure leaves the merge's tree unverified for good [...] Mismatches are not repaired automatically; the person runs the base's checks on the merge commit or reverts it.

Assurance strings, `src/ops/receipt.ts:405-411` [read], verbatim:

```ts
const ASSURANCE: Record<MergeAssurance | 'none', string> = {
  prevented:
    'Assurance prevented: the base branch required an up-to-date head, so the merged tree was the checked one.',
  detected:
    'Assurance detected: nothing prevented the base from moving before the merge, so the merged tree was compared with the verified one after it.',
  none: 'Assurance not recorded: this merge was recorded before orch compared trees.',
};
```

**What a mismatch does** [read: `mergedTreeVerdict`, `src/core/workflow.ts:1729-1755`; `docs/workflow.md:1183-1187`]:
- the merge is recorded `verified: false`;
- the ticket stays open;
- `orch job merge` exits 1;
- the controller's outcome is `unverified-merge`;
- the reason reads "merge commit `<sha>` has tree `<sha>`, not the verified head's `<sha>`: the base moved to `<sha>` before GitHub merged, so the merged tree was never checked; run the base's checks on `<merge commit>`, or revert it";
- a commit GitHub cannot read is treated the same (`treeMatches: null`), never assumed to match, and never retried.

The 0370 receipt's Merge block [ran: `orch ticket show 370`], verbatim:

```text
### Merge

Merged head `45797fc953c429e251bcfd29e55650ff32a7cbd8`, merge commit `6df4b2557783e3bbd0365d5b0d8fb6a9083f48e5`, verified: yes

- Verified head: `45797fc953c429e251bcfd29e55650ff32a7cbd8`, tree `3d219775dceb37fdddd50d01ee49452a5be60f62`
- Merge commit: `6df4b2557783e3bbd0365d5b0d8fb6a9083f48e5`, base `33bf2b23570ae89509854159c7bb2da794456124`, tree `3d219775dceb37fdddd50d01ee49452a5be60f62`
- Trees match: yes

Assurance prevented: the base branch required an up-to-date head, so the merged tree was the checked one.
```

The merge's base `33bf2b2` is the same commit as the job's merge base. The base never moved during this job, so the tree CI checked and the tree that was merged are literally the same object.

**Recount: 436 jobs with a recorded successful merge** [ran]:

| evidence on the merge | count | notes |
| --- | --- | --- |
| verified, trees compared and equal, `prevented` | 168 | orch 129, other repositories 39 |
| verified, trees compared and equal, `detected` | 40 | all orch, 2026-12-01T02:00Z to 2026-12-05T03:10Z |
| verified, no tree comparison | 224 | 2026-11-21 to 2026-12-01T00:33Z; orch 158, others 66 |
| recorded `verified: false` | 2 | see below |
| no `verified` field at all | 2 | orch, 2026-11-19 |

- **Qualifier (a): 208 of 208** merges that orch made and compared matched (168 + 40). Not "every merge": 224 earlier merges predate the comparison, and their receipts say "Assurance not recorded".
- First compared merge: 2026-12-01T01:27Z.
- Who performed the 208: the controller 200, a dashboard click 4, `orch job merge` at the CLI 4.
- The two `verified: false`:
  - Ticket 0401, 2026-12-08. A person merged on GitHub and orch's refresh recorded it. Reason: "the PR is merged, but the job has no passing CI verdict of its own to compare with". `treeMatches: false`. This is the only recorded mismatch, and it is a hand merge of a different head, not a moved base.
  - One early merge on 2026-11-21, with no tree fields.
- The tree comparison has never found a mismatch on a merge orch made.

---

## 3. Caveats the post must not contradict

1. **The policy fixes which commands run, not what they do.** A job cannot change the command list without a person, but it can change what `npm run lint` does. `docs/operations.md:1363-1365` [read]: "Labelling is not prevention: the policy fixes which commands run, not what the job's scripts do, and a reason is checked for presence, not quality."
2. **Any non-zero exit at the base is red.** A load failure counts, and so does a `TypeError` from calling a function the base lacks. That happened in the showcase run: 3 of its 9 failures. Telling the two apart is left to reviewers.
3. **A bug that lives in a test-kind path cannot go red** (0474). "Test-kind" is a path pattern, so everything under `tests/` qualifies, helpers and fixtures included.
4. **The gate has almost never refused.** 90 of 93 records passed. There are zero `no-tests` records. No recorded case exists of an agent trying to ship a bug fix with no test and being stopped. The data cannot separate "builders always write the test" from deterrence.
5. **The regression gate is opt-in per repository and applies only to tickets typed `bug`.** 24 bug fixes merged elsewhere without it. The type is whatever the ticket says. Nothing checks that a bug was filed as a bug.
6. **"Agents never reclassify" is prose, not code.** The reclassification event also does not record an actor.
7. **The base-move window is open.** orch does not close it. `prevented` is GitHub's rule closing it, not orch. `detected` only tells you afterwards, and a mismatch is not repaired. A transient read failure "leaves the merge's tree unverified for good".
8. **The detector has never fired on a merge orch made.** It is untested in anger.
9. **Under `ci`, orch does not run the tests.** GitHub does, on workflows the branch can edit, hence the workflow rule. orch cannot tell whether the required checks run the full suite. Since 2026-12-16, reviewers see a commit that only the fast tier has run on.
10. **One sanctioned exemption from "a run at HEAD":** the opt-in `base-merge-ci` rule (`CLAUDE.md:139-148`). After a clean base merge that touched none of the job's files, under `ci` with required checks, the delivery gate accepts the previous run and lets CI prove the merged head. It is off by default. One sentence at most, but do not write "every gate always needs a run at HEAD" without it.
11. **Decision 37's own gap:** "a conflict resolution inside a base-integration merge commit, which is accepted as a merge." `CLAUDE.md` now says edits inside a merge commit are treated as new code and sent to rework. I did not trace the code, so do not claim the gap is closed or open. Leave it out.
12. **The workflow rule covers `.github/workflows/` only.** Package scripts and test configuration are "left out" on purpose and are labelled for reviewers. The changed workflow still runs once before any human looks.
13. **A person's dashboard merge skips `workflow-changed` and `not-authorized`, nothing else.** It still needs the exact head, CI evidence, and acceptance items.
14. **No stale-run refusal is on record.** See 2.4. "A gate would refuse" is true in code and has zero recorded instances of that message.
15. **Run-to-commit binding lives in the database, not in the logs.** The logs do not print HEAD. The earlier report quotes a reviewer admitting reliance on the coordinator for that. [not rechecked]
16. **All numbers are one person's installation.** About four in five jobs are orch's own repository.

---

## 4. Terminology (orch's exact names)

| term | meaning |
| --- | --- |
| **policy** | The `verification` section of `factory.json` at the repository root. `verification.commands` are **checks**, each with `id`, `command`, `args`, `cwd`, `required`, `timeoutMs`. |
| **effective policy** | The one that governs a job. Source is `baseline` (the file at the merge base) or `authorized` (a snapshot a human accepted via **Accept verification policy** / `accept-policy`). |
| **merge base** | `git merge-base <base branch> HEAD`. Used for the policy and for the red side. |
| **policy fingerprint** | 16 hex characters. Stored on a run as `configFingerprint`. |
| **verification run** | One execution of the policy by `orch verify`, numbered globally (807, 808). Status is `running`, `passed`, `failed`, or `interrupted`. "Valid for HEAD" is recomputed, never stored. |
| **`configuration-required`** | `orch verify`'s status when the baseline has no policy. |
| **authority** | `verification.authority`: `local` (default: the policy's commands are the full checks) or `ci` (GitHub CI is the one full test run). |
| **`preReviewChecks`** | The GitHub checks the pre-review pass waits for. |
| **`ciHead`** | The PR head GitHub's passing verdict was recorded for. The docs call it "the verified head". |
| **required checks** | The checks GitHub requires on the base branch. |
| **regression record** | A `regression_runs` row plus a `verification.regression` event, with a `regressionId`. Statuses: `passed`, `not-red`, `not-green`, `no-tests`, `exempt`. The sides are **red** (at the base) and **green** (at HEAD). Logs are `regression-red.log` and `regression-green.log`. |
| **gate** | A check in `src/ops/gates.ts` that a stage completion must pass. A refusal is a `gate.refused` event. |
| **`needs-human`** | The stage a job escalates to. |
| **`ticket.reclassified`** | The ticket-history event for a type change. |
| **receipt** | "Merge receipt": Markdown written into the PR body and shown by `orch ticket show`. |
| **assurance** | `prevented`, `detected`, or not recorded. |
| **`verified`** | On a merge: the merged head is `ciHead` and the trees are equal. |
| **`treeMatches`**, **`verifiedTree`**, **`mergedTree`**, **`baseSha`** | Fields on `pr.merged`. |
| **`workflow-changed`**, **`head-changed`**, **`base-moved`**, **`unverified-merge`** | Merge block codes and outcomes. |
| **sensitive changes** | Labelled paths of kind `policy`, `ci`, `test-config`, `deps`, or `tests`. They label, never block, with the workflow rule as the one exception. |

---

## 5. Visuals

### (i) What red builds versus what green builds

Three columns of the same ten file slots, for 0370:

| slot | merge base `33bf2b2` | red tree | green tree = HEAD `45797fc` |
| --- | --- | --- | --- |
| 4 test files (`tests/init.test.ts`, `tests/readiness.test.ts`, `tests/server-readiness.test.ts`, `web/src/App.test.tsx`) | old | **from HEAD** | from HEAD |
| 4 source files (`src/cli/init.ts`, `src/core/readiness.ts`, `src/ops/init.ts`, `web/src/Actions.tsx`) | old | **from base** | from HEAD |
| `README.md` | old | from base | from HEAD |
| 1 added doc | absent | **absent (removed)** | present |
| everything else in the repository | same | same | same |

- **Ordering strip under it:** four checks pass at HEAD (2 m 54 s), revert non-test changes, run the command (180 s, exit 1, 9 failed and 225 passed), restore HEAD, confirm the worktree is clean at the same HEAD, run the same command (175 s, exit 0, 234 passed), record `passed`.
- **Labels:**
  - "tests orch picked: added or modified files whose path is test-kind";
  - "same command both times";
  - "red must exit non-zero";
  - "green must exit 0".
- **Outcome branches:** red exits 0 gives `not-red`, and green never runs. Green exits non-zero gives `not-green`. No changed test file gives `no-tests`. All changes `.md` gives `exempt`.
- **0474 inset, same layout, three slots:**
  - `tests/run-fixture.ts` holds both the defect and the fix. It is test-kind, so it stays **from HEAD** on the red side.
  - `tests/vitest-config.test.ts` is from HEAD.
  - `vitest.config.ts` is test-config, so it is from base.
  - The fix is still present in the red tree, so red exits 0 (2 tests passed, 9 s) and the record is `not-red`.
  - Caption idea: the rule that keeps tests at HEAD is the same rule that cannot see a bug inside a test file.
- **Caveats to keep visible:**
  - the red tree is never committed; it exists only in the worktree, under the lock;
  - "test-kind" is a path pattern;
  - a non-zero exit is red whatever the cause.

### (ii) The base-move window at merge time

A timeline with two lanes, orch's reads and GitHub's `main`:

1. CI passes on head H. H contains base tip B0. The tree of H is what was checked.
2. orch reads the PR's files.
3. orch reads the PR. Head is H, else `head-changed`.
4. orch reads the compare. H contains the current base tip, else `base-moved`: integrate and re-run CI.
5. **Window opens** after read 4.
6. `gh pr merge --merge --match-head-commit H`. GitHub refuses if the head is not H. Nothing in this command pins the base.
7. **Window closes** when GitHub makes merge commit M with first parent B.
8. orch reads the PR again: MERGED, M.
9. orch reads the trees of H and M. Equal gives `verified: true`. Not equal gives `verified: false`, the ticket stays open, the outcome is `unverified-merge`, and a person runs the base's checks on M or reverts it.
10. orch reads the base branch's rules and labels the merge.

Two variants of the window:

- **`prevented`:** GitHub's "require branches to be up to date" rule (or a merge queue rule) is on the base. If B moved to B1 inside the window, GitHub itself refuses the merge. Draw the window with a lock owned by GitHub, not by orch.
- **`detected`:** no such rule. If the base moves inside the window, GitHub merges H onto B1, a tree nobody ran. Step 9 is the only thing that notices, after the fact.

Caveats for the figure:
- The tree comparison runs in both variants (168 `prevented` and 40 `detected` merges were all compared). The label says which protection applied, not whether the comparison ran.
- The label is read after the merge (step 10).
- If the rules cannot be read, the label is `detected`.
- Zero mismatches have been found in 208 merges.
- The 224 earlier merges have neither comparison nor label.
- The equal-tree argument: if the base did not move, the merge of H into B has exactly H's tree. That is why one hash comparison suffices (0370: both `3d219775...`).

### (iii) Closing table: four ways "tests pass" can be false

| "Tests pass" is false because | orch's mechanism | where | what it does not cover |
| --- | --- | --- | --- |
| they were never run (the sentence was written, not earned) | orch runs the policy's commands itself and records each check; under `ci`, GitHub's required checks are the test run | `orch verify`, `src/ops/verify.ts`; `ciHead` | the policy fixes which commands, not what the scripts do; orch cannot tell if CI runs the full suite |
| they ran on a different commit | validity recomputed at every gate from HEAD, tree, dirty list, fingerprint; CI verdict bound to the exact head; merge pinned with `--match-head-commit` | `runInvalidReason`; `mergeDecision` `head-changed` | the opt-in clean-base-merge exemption |
| they ran under rules the job rewrote | policy read from the merge base, a changed `factory.json` needs a person's accept; a PR touching `.github/workflows/` is merged only by a person | `effectivePolicy`; `touchesWorkflows` | package scripts and test config are labelled, not blocked; the changed workflow still runs once |
| they pass but would have passed without the fix | red on the base, green at HEAD, with tests orch picks | `runRegression`, `regressionReason` | only `bug` tickets in opted-in repositories; any non-zero exit is red; a bug in a test file cannot go red |
| (fifth, if the table grows) what merged is not what was tested | compare-contains-base before the merge; tree comparison after; `prevented` or `detected` on the receipt | `mergedTreeVerdict`, `ASSURANCE` | the window is not closed by orch; 224 merges predate it; never fired |

The thesis lists four accepted kinds of evidence and the outline's table lists four failure modes. They do not map one to one, because the regression pair answers a fifth question. Either use five rows, or fold "untested base" into the "different commit" row as "a different tree". I recommend five rows.

### (iv) Suggested extra: one run, one commit

A two-row strip for the 0370 job (times UTC, 2026-12-05):

| time | event |
| --- | --- |
| 15:08 | commit `77b1b14` |
| 15:08 to 15:11 | run 807 |
| 15:17 | record 20 |
| 15:18 | build completes |
| 15:21 | simplify commit `45797fc` (+5/-7 in one file); 807 is now evidence for nothing current |
| 15:21 to 15:24 | run 808 |
| 15:30 | record 21 |
| 15:31 | simplify completes |
| 15:45 | CI passing on `45797fc` (7 required checks) |
| 15:48 | review |
| 15:50 | approve |
| 15:51 | merged |

The point it makes: a twelve-line cleanup cost a full second run and a second six-minute red and green pair, on purpose.

### (v) Optional: the receipt's Merge block

Show the two equal tree hashes highlighted, with the three assurance sentences set beside it as the only three things a receipt can say.

---

## 6. Reproduction

Helper scripts and raw outputs are in the scratch directory `_scratch/orch-4/` of the blog worktree area (not committed). All commands are read-only.

```sh
# snapshot
orch job list --json --limit 100000 > jobs.json
orch ticket list --json --all > tickets.json

# one pass over every job's events (8 at a time; about 5 minutes on a loaded machine)
node all.mjs jobs.json all.json      # runs: orch job events <id> --json --limit 100000

# merges by evidence class, regression records, 37 of 37, workflow-changed, verification totals
node sum.mjs all.json tickets.json
# cross-checks: actors of compared merges, the non-orch regression record, gate.refused texts,
# detected/prevented by day
node sum2.mjs all.json tickets.json
node sum3.mjs all.json               # the "HEAD is X but build.md describe Y" refusals

# ticket 0370 and 0474
orch job events job-2e3aa97b --json --limit 100000 > ev370.json
orch job events job-af81a64f --json --limit 100000 > ev474.json
orch ticket history 474 --json > hist474.json
orch ticket show 370 ; orch ticket show 474
node ev.mjs ev370.json "verification|pr\.merged|stage" 900
node ev.mjs ev474.json "verification|pr\.merged|job\.(blocked|resumed)" 1500

# logs (ANSI and local paths stripped by the helper)
node lines.mjs <data dir>/jobs/job-2e3aa97b/artifacts/verification/808/regression-red.log 1 242
node lines.mjs <data dir>/jobs/job-2e3aa97b/artifacts/verification/808/regression-green.log 1 21
node lines.mjs <data dir>/jobs/job-af81a64f/artifacts/verification/1087/regression-red.log 1 22

# git facts (in the orch checkout)
git log --format="%h %ad %s" --date=short -- factory.json
git log --diff-filter=A --format="%h %ad %s" --date=iso -- src/ops/verify.ts     # 930d450
git diff --name-status 33bf2b2 45797fc       # 0370: ten paths
git diff --stat 77b1b14 45797fc              # the simplify commit
git diff --name-status 9dbbb76^ 9dbbb76      # 0474: three paths
```

Definitions used in the counts:

- **Merge:** a job with a `pr.merged` event whose payload has `ok: true`. The first such event per job is used.
- **Compared and equal:** `verified === true && treeMatches === true`.
- **No comparison:** `verified === true` and no `treeMatches` field.
- **37 of 37:** jobs in orch, with a merge, whose ticket's type is `bug` in today's ticket list, merged after the first `verification.regression` event (2026-11-30T23:12:27Z). The final status is the last `verification.regression` event on the job.
- **Workflow stops:** `runner.stopped` events whose `code` is `workflow-changed`.

Not re-run today:
- the full reclassification scan over every ticket's history (earlier today on 532 tickets; I checked only the two newer ones);
- the 1,295 runs and 101 flaky figures;
- the completion review's "11 of 11";
- the timing of the second repository's `regression` block.

---

## 7. Validation pass on the finished draft (2026-12-22T06:35Z, 2026-12-21 local)

Checked against orch `main` 8e49be1 again; the whole database was recounted (497 jobs). Every verbatim quote, code block, receipt line and log line in the draft matched its source, and all three figures and the five-row closing table were confirmed. Corrected in the draft:

1. **Counts moved since section 2.** Regression records 95 (92 `passed`, 2 `not-red`, 1 `not-green`, 0 `no-tests`, 0 `exempt`). Orch bug-fix jobs merged since the gate went on: 38 of 38 end on `passed`. Compared merges: 212 of 212 equal (172 `prevented`, 40 `detected`); 224 without comparison is unchanged. The second repository now has two records, both `passed`. Outside orch, 26 bug-fix jobs merged over all time, 24 with no record (the last of those on 2026-12-10). Workflow stops are still 5 jobs.
2. **"Before the comparison existed on 2026-12-01" mixed clocks.** The first compared merge is 2026-12-01T01:27Z, which is 2026-11-30 local; the comparison code was committed 2026-11-29 local. The post's other dates are local, so it now says "before the first compared merge on 2026-11-30". Four more merges sit in neither group (2 recorded `verified: false`, 2 with no `verified` field), so "another 224" is not the whole remainder.
3. **0474 "merged with no regression record" was too broad.** The job carries records 53 and 54 (`not-red`) for the earlier head. The merged head has none, because its run came after the retype. The ticket history records the reclassification, not the absence of a record.
4. **"The next gate refuses" a job-edited policy was wrong.** The refusal sits at completing approve and at the delivery gate (push and PR create); build and simplify completions are not refused for it. `docs/workflow.md`: "`approve` and delivery are refused".
5. **"A chance red isn't accepted" is instruction text, not code.** The gate accepts any non-zero exit on the red side and cannot tell a chance failure from a real one.
6. **The red log block is a splice.** Its lines are verbatim, but it drops the `cwd:` line, the nine test-name lines and the `Duration` line, and the `AssertionError` line comes from the stderr part of the same file. The draft now says the log is trimmed and marks the cut.
7. **Hero alt said "at the base commit".** The red tree is base source under HEAD's tests.
8. **Two clocks.** The logs print local time (UTC-8) and the timeline figure is UTC; the draft now says so. The logs shown are run 808's pair, the second in the job, and "about six minutes" is per pair.

Caveats confirmed and left as they are: the one-line exemption omits two conditions (every commit the base gained must be one of orch's own verified merges; delivery gate only); `detected` is also the label when the base's rules cannot be read; one mismatch is on record, a hand merge on GitHub, so "on a merge orch made" must stay; no stale-run refusal is on record.

Cross-post notes (not changed here): post 1 says the red run was "on the base commit" (looser than base source under HEAD's tests) and describes the simplify commit as three strings becoming one constant (the diff replaces a four-entry table with a one-branch function). Post 3's "refused at approval and at all four doors" agrees with item 4.

Not verified: when the second repository's policy gained its `regression` block; who typed the 0474 retype (`actor: null`); GitHub's branch-protection settings themselves.

---

## 8. Follow-up edits (2026-12-22)

The author's decisions, applied to the draft without a recount. The counts in sections 2 and 7 stay as the record; the post now carries fewer of them.

1. **The sentence about bug fixes merged outside orch is gone.** The post now says only that the claim is orch's repository only, that the gate is opt-in per repository, and that a second repository has only just started recording pairs. Caveat 5's count of bug fixes merged elsewhere is no longer in the post.
2. **Live tallies softened to words.** Regression records by status: "nearly every record was `passed`, with a few `not-red` or `not-green`". Bug-fix jobs: "every bug-fix job merged since the gate went on", orch's repository only (qualifier b). Compared merges: "every merge that orch made and compared, a little over 200 of them", most `prevented` and the rest `detected`, and "about as many again" recorded before the first compared merge (qualifier a). Workflow stops: "a handful of jobs". The count is still dated once, late on 2026-12-21.
3. **Ticket 0370 and 0474 numbers are unchanged**: they are the post's evidence.
4. **The three figures were redrawn 360 wide** for phones, with the same data and labels. The run timeline now runs top to bottom. In the red-and-green figure each row's label sits above its pair of boxes, and the 0474 green column is three dashed "never run" boxes where it was one. The merge figure wraps its labels.
