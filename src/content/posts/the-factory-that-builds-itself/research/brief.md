# Domain brief: "The factory that builds itself" (orch, post 5)

Produced by an expert pass run read-only inside the authority repository on 2026-12-21 (local).

The repo is unchanged since the reports: `main` is still `8e49be1` (merged 2026-12-18T01:38Z), with no new commits. Only the live database has moved, so every code quote and git count holds, and the `orch metrics` totals drifted slightly. Tags: [read] file or commit, [ran] command output today (2026-12-21 local), [inferred].

## A. Strongest story, and corrections

**Story.** The feared failure (a job gated by the code it is editing) never happened; the real cost of self-hosting was restarts. On 2026-11-26 the run sat idle about 90 minutes across three stalls. The fix was filed 31 seconds after the third hand-typed resume and merged 63 minutes later by the factory itself.

**Worth emphasizing.**

- The stalls have durations, which neither report has: 21 min 15 s, 58 min 15 s and 11 min 02 s, about 90.5 min in total.
- Ticket 0523 (2026-12-16) is the best "judge is main" case: the job added a policy key that the installed build could not parse. Its stop message says so in orch's own words (quoted in D).
- The stall-causing stop (ticket 0172) was itself factory-built, as PR #187.

**Corrections.**

1. **Ticket 0172's merge time.** It merged at 2026-11-26T07:26:56Z, not 06:19Z; 06:19:08Z is the build commit `0547f18`. The first stall came 7 h 50 min after the merge, so the earlier report's "nine hours later ... three times" is wrong.
2. **"Agents linked from the primary checkout" is not literally true on this machine.** Skills are junctions (live). Of the 13 factory agent files, 2 are symlinks and 11 are managed copies that `orch install` writes from the primary checkout [ran]. Safe wording: "installed from the primary checkout by `orch install`". Either way a job's branch never feeds them.
3. **"Day two / day three" holds only on UTC calendar days.** The first commit is 2026-11-13T07:21:12Z, the rule 11-14, the removal 11-15. In local time the removal is day four, and by elapsed time the rule was written at +20 h. Say "the second day" and "44 hours later".
4. **"16 hand-offs" is a floor.** The session log starts 2026-11-29T17:51:18Z, so hand-offs between the 11-26 merge and that point are uncounted. Say "16 recorded".
5. **Use 426 PR merges, not 429.** Three first-parent merges are "Merge branch 'main'".
6. **Section 5 is one stage short.** The job passed pr and ci twice (before review and after approval): nine stage starts.

## B. Verified facts by section

### 1. The rule

- **Added** in `05762f0` at 2026-11-14T03:38:25Z [ran]. `CLAUDE.md` text: "Never run `/factory` against this repository. The installed `orch` is this checkout's `dist/`, so a factory job editing `src/` would be gated by the code it is changing. Change `orch` from a session in its own worktree and open a draft PR."
- **Removed** in `da095bf` at 2026-11-15T23:25:47Z. It lived 43 h 47 min 22 s [inferred from the two times].
- **Replacement**, now `CLAUDE.md` lines 287-289 [read]: "`/factory` may run against this repository. A job's gates are the installed `orch` (the primary checkout's built `dist/`), not the job's branch; the job's own `src/` is exercised only by its verification run in its worktree. Rebuild `dist/` only from `main`."
- **Decision** `docs/decisions/2026-11-15-factory-may-run-on-orch.md` [read]:
  - "In practice several jobs ran on orch and delivered (PR #34 among them), and the concern does not hold: the gates a job passes through are the installed `orch`, which is the primary checkout's built `dist/`, while the job edits its own worktree."
  - Rejected: "Dedicated self-hosting infrastructure (a pinned second install, a separate data directory): nothing has failed that it would have prevented."
- **Jobs created inside the ban** [ran `orch job events`]:
  - job-653001ca: created 2026-11-15T16:58:58Z, PR #34 recorded 17:32:44Z, completed 17:36:42Z.
  - job-56af2695: created 22:55:41Z, 30 min before the rule was dropped, PR #36.
  - Both were interactive `/factory` sessions, not the controller.

### 2. The judge

- `package.json` `bin`: `"orch": "./dist/cli/main.js"`. README install line: `npm install && npm run build && npm link   # orch on PATH, running dist/` [read].
- `orch doctor` today reports the install root as the primary checkout and "16 linked" skills and agents [ran].
- README line 30 (not re-read today, from the earlier report): "It builds itself: this repository's own tickets go through `orch`, from spec to verified merge, under the same gates as any other repository's."

### 3. Three ways to change the judge

See D for the code and the real cases.

- **Policy:** read from the merge base; a diff refuses the gate until a person accepts it.
- **Workflows:** merge blocked with `workflow-changed` unless a person clicks Merge.
- **Policy-run scripts:** labelled `policy`, reviewers must name them, nothing is blocked.

Totals today over the whole history and all repositories [ran `orch metrics`]: `policy-acceptance 7` jobs, `runner-stopped:workflow-changed 5` jobs.

### 4. The stalls

- **Decision** `docs/decisions/2026-11-25-environment-stops-are-resumable.md` [read]:
  - "A controller is a long-lived process running the code it loaded."
  - "Reloading or re-executing the controller was left out: stopping is simple and costs one `orch resume`."
- **Three `runner.stopped` events**, code `orch-rebuilt`, each with the job in `review` [ran]. The reason text is "orch was rebuilt since this controller started; run orch resume".

| Stopped (UTC) | Job, ticket        | Next claim   | Idle        |
| ------------- | ------------------ | ------------ | ----------- |
| 15:16:59.627  | job-62c6eaad, 0095 | 15:38:14.205 | 21 min 15 s |
| 17:33:41.686  | job-73f5b20c, 0163 | 18:31:56.104 | 58 min 15 s |
| 21:03:15.517  | job-6719ad0c, 0175 | 21:14:17.460 | 11 min 02 s |

- "Next claim" standing for "the person typed `orch resume`" is [inferred].
- Ticket 0181's body [ran]: "Seen three times on 2026-11-26 (15:16Z, 17:33Z, 21:03Z): each time the person pulled and rebuilt to pick up a fix just merged, and the run sat until they typed `orch resume`."

### 5. The fix

- **Ticket 0181** was created at 2026-11-26T21:14:48.339Z: 11 min 33 s after the third stop and 31 s after the third resume.
- **Job job-5db3fa28** was created at 21:23:26.964Z and merged at 22:18:05.079Z by the controller actor. That is PR #199, merge commit `8aaa4e6`, one review round with three reviewers passing.
- **Durations:** job creation to merge 54 min 38 s; ticket to merge 63 min 17 s [ran].
- **Decision** `docs/decisions/2026-11-26-rebuilt-controller-hands-off.md` [read]:
  - "Rebuilding to pick up a merged fix is routine, and each time the run sat until a person typed `orch resume` (2026-11-26, three times). The child is exactly that command, so it changes nothing a person's `orch resume` would not"
  - "The lock passes through release and acquire, so at no moment do two processes hold the slot"
  - "Re-executing in place without a waiting parent was not taken: Node has no portable `exec`, and on Windows the terminal would lose its foreground process."
  - "Each rebuild during a run nests one more waiting process (one level per rebuild); that is accepted."
- Ticket 0181's Why: "Rebuilding to pick up a merged fix is routine. It should cost one step, not a stop until the person notices."

### 6. Numbers today

**Recovery section of `orch metrics`, verbatim** [ran]:

- "Recovery: 25 interruptions; by kind: stop 5, rebuild 16, limit-wait 4"
- "lost work: 0.0s (20 of 25 known); duplicated jobs: 0 (20 of 25 known); most commands to continue: 2"

**The 16 rebuild rows.** "Jobs" is the number of jobs in flight; "unknown" means lost work is unknown for that row.

| #   | Stopped (UTC)       | Gap (s) | Jobs    |
| --- | ------------------- | ------- | ------- |
| 1   | 2026-11-29T22:18:13 | 2.3     | unknown |
| 2   | 2026-12-01T00:33:40 | 2.5     | unknown |
| 3   | 2026-12-05T16:14:12 | 1.9     | unknown |
| 4   | 2026-12-06T01:54:55 | 2.8     | unknown |
| 5   | 2026-12-07T00:44:48 | 3.0     | 1       |
| 6   | 2026-12-07T05:27:11 | 2.8     | 2       |
| 7   | 2026-12-07T16:03:35 | 3.1     | 2       |
| 8   | 2026-12-08T21:11:15 | 2.5     | 1       |
| 9   | 2026-12-08T21:54:30 | 2.3     | 1       |
| 10  | 2026-12-08T23:19:29 | 1.8     | 0       |
| 11  | 2026-12-09T07:36:07 | 2.8     | 0       |
| 12  | 2026-12-10T01:11:17 | 6.9     | 1       |
| 13  | 2026-12-13T16:07:28 | 2.2     | 1       |
| 14  | 2026-12-14T01:10:51 | 2.9     | 2       |
| 15  | 2026-12-14T15:18:49 | 2.9     | 0       |
| 16  | 2026-12-16T08:40:30 | 2.8     | 2       |

- Minimum 1.8 s, maximum 6.9 s, median 2.8 s [inferred]. The count and range are unchanged from the reports.
- Lost work is 0.0 s in the 12 of 16 rebuilds where it is known, and in 20 of 25 interruptions overall.
- Controller sessions: 70 (90 runs, 2 open); ends 89: finished 67, orch-rebuilt 16, stopped 5, discarded 1. The reports had 66 sessions and 86 runs.
- Deepest nesting is three rebuilds in one session, on 2026-12-07 and again on 2026-12-08 [inferred from session ids].

**PR merges on `main`** [ran]. The cut is local midnight (UTC-8), which is 2026-11-22T08:00Z.

| Measure                                           | Count       |
| ------------------------------------------------- | ----------- |
| First-parent commits                              | 446         |
| First-parent merges                               | 429         |
| PR merges                                         | 426         |
| PR merges from `factory/job-*`                    | 366 (85.9%) |
| PR merges since 2026-11-22                        | 323         |
| Factory PR merges since 2026-11-22                | 311 (96.3%) |
| Other PR merges since 2026-11-22                  | 12          |
| PR merges before 2026-11-22, factory of total     | 55 of 103   |
| Non-merge commits                                 | 956         |
| Non-merge commits with a Claude co-author trailer | 952         |
| All commits                                       | 1,771       |

Commands:

```
git rev-list --first-parent --count main
git rev-list --first-parent --merges --count main
git log --first-parent --merges --format=%s main | grep -c "^Merge pull request #"
  ... | grep "^Merge pull request #" | grep -c "/factory/job-"
(the same two with --since="2026-11-22 00:00:00")
git rev-list --no-merges --count main
git log --no-merges --format=%B%x00 main | tr "\n" " " | tr "\0" "\n" | grep -ci "Co-Authored-By: Claude"
```

Orch job rows today: 381 (364 completed, 15 cancelled, 2 pending); the reports had 379. All-repository finished jobs: 491 (was 488).

## C. Hand-off code and sequence

`src/ops/run.ts` at `8e49be1`. The function sits at lines 3016-3042.

```ts
// line 2988
export const HANDOFF_REFUSAL_MS = 10_000;
// line 2995
export const HANDOFF_ENV = 'ORCH_HANDOFF';

// lines 3016-3042
export async function handOff(
  handoff: NonNullable<RunSummary['handoff']>,
  o: {
    json?: boolean | undefined;
    log: (line: string) => void;
    launch?: HandoffLaunch | undefined;
    clock?: (() => number) | undefined;
  },
): Promise<number> {
  const clock = o.clock ?? Date.now;
  const args = [
    join(installRoot(), 'dist', 'cli', 'main.js'),
    'resume',
    ...(handoff.repo === null ? [] : ['--repo', handoff.repo]),
    ...(o.json ? ['--json'] : []),
  ];
  o.log('Handing this session to the new build: orch resume');
  const started = clock();
  const code = await (o.launch ?? runForeground)(process.execPath, args, { [HANDOFF_ENV]: '1' });
  if (code !== 0 && clock() - started < HANDOFF_REFUSAL_MS) {
    o.log(
      `Handoff refused: the new build's orch resume exited ${code === null ? 'on a signal' : String(code)} ` +
        'at once. The session is left as it was; run orch resume.',
    );
  }
  return code ?? 1;
}
```

**Sequence** [read]:

1. **Stamp at start.** The controller reads `buildStamp()` once (`run.ts` 2797-2798). In `src/ops/install-build.ts` lines 30-33 that is the string `<commit>@<mtimeMs>` of `dist/build-info.json`, "so a rebuild from the same commit differs too". No stamp turns the check off.
2. **Check.** `environmentBlock` (line 2844) is `builtAt !== null && build() !== builtAt`, a plain string inequality. The interface comment (446) says "Checked before each ticket and each child launch". The call sites are before taking a ticket (2503), before a child launch (1179), after a wait (1712) and at resume start (2925). So it fires between steps, never mid-session.
3. **Halt.** The session is saved unfinished and an `end` entry with code `orch-rebuilt` is logged. The summary carries `handoff: { repo }` (2934-2940).
4. **Release.** The command's `finally` releases the slot lock and the store is closed. Only then does `runRunner` in `src/cli/run.ts` (189-202) print the parent's summary and call `handOff`.
5. **Child.** The parent spawns `node <install root>/dist/cli/main.js resume [--repo ...] [--json]` through `runForeground` (`src/core/exec.ts` 329): inherited stdio, no shell, never detached, with `ORCH_HANDOFF=1`.
6. **Child takes over.** It acquires the lock, writes its PID into the session and owns the stop files. It reads the mark once and deletes it (`cli/run.ts` 231-232) so no Claude session inherits it.
7. **Parent waits.** It only waits, then exits with the child's code (1 on a signal). It hands off at most once. A later rebuild is the child's hand-off, so there is one nested waiting process per rebuild.
8. **Refusal.** A non-zero exit within 10 s logs "Handoff refused ..."; the session stays resumable, nothing retries, and a person runs `orch resume`. No refusal is visible in the data.

## D. How the judge is wired

**Install.**

- **Binary:** `npm link` puts `orch` on PATH pointing at the clone's `dist/cli/main.js`.
- **Skills and agents:** `orch install` installs `skills/<name>` and `agents/<name>.md` from the install root into the user's Claude config (`docs/development.md` 403-416, decision 008). Skills are a junction or symlink. Agents try a file symlink, then a hard link, then a managed copy that `orch install` refreshes.
- **Unverified:** whether stage sessions load agents only from that global directory.

**Policy.**

- `effectivePolicy` in `src/ops/verify.ts` lines 180-208 runs `git merge-base <base> HEAD` and reads `factory.json` at that commit (`policyAt`), unless the job holds a person-authorized policy.
- A differing HEAD policy sets `diff`, and `requireAuthorizedPolicy` in `src/ops/gates.ts` 203-216 refuses with "... is refused: the worktree's factory.json changes the verification policy (added: ...; removed: ...; modified: ...). A human must accept it (dashboard: accept-policy) or the change must be reverted."
- README lines 126-127: "`orch` runs only the checks a repository has committed in `factory.json`, read from the merge base of the job branch (code the job did not write)."
- README line 139: "A job that edits `factory.json` changes nothing by itself: a human accepts or rejects the proposal from the dashboard".
- `agents/factory-builder.md` line 99: "Never edit `factory.json`, CI workflows, or test configuration to make a check pass."

**Real policy case: ticket 0270** (turn on the bug-regression gate for orch), job-94fc6817 [ran].

- Stopped 2026-11-30T19:21:47Z with: "verification policy needs human acceptance: factory.json adds verification.regression (npx vitest run, 30 min per side), as ticket 0270 intends; verify run 645 passed at b139d4c under the baseline policy".
- `policy.authorized` at 20:30:30Z, source dashboard.
- Merged by the controller at 22:08:17Z.

**Workflows.**

- `changesWorkflows` in `src/ops/merge.ts` lines 391-405 uses GitHub's file list for the PR, "never from the local clone". It is true (fail closed) when the list is missing or its length differs from the PR's `changedFiles`.
- `mergeDecision` in `src/core/workflow.ts` 1636-1642 blocks with code `workflow-changed` when `facts.changesWorkflows && !facts.byHuman`.
- Decision `docs/decisions/2026-11-22-workflow-changes-need-a-human-merge.md`:
  - "GitHub runs the workflow as it exists on the PR branch, so a job can change the very checks that judge it: drop the test step, mark a job `continue-on-error`, or skip a path, and the verdict that completes the job and allows the merge comes back green."
  - "Requiring a human click for exactly these files keeps the judge out of the defendant's hands without blocking any other change."

**Real workflow case: ticket 0523** (two-tier CI), job-0aac757f, PR #430, which adds `.github/workflows/fast.yml` [ran].

- `runner.stopped` at 2026-12-17T03:18:09Z, code `workflow-changed`: "workflow-changed: the PR changes .github/workflows/ (or that could not be checked), which decides what CI runs; only a human merges it (Merge on the dashboard)".
- `pr.merged` at 03:27:57Z by actor `dashboard`, 9 min 48 s later.
- Earlier, at 2026-12-16T22:29:46Z, the same job stopped with: "orch gh push refuses delivery because the worktree changes the verification policy; additionally the installed orch (built from main) cannot parse the new key (candidateError: unknown key "preReviewChecks"), so accepting the policy may itself be refused until orch is rebuilt with this change."
- That job has no `policy.authorized` event. Follow-up tickets 0525 and 0527 turned the key on with a person's acceptance. That the line was reverted and deferred is [inferred].

**Scripts.**

- `policyScriptPaths` and `classifyChanges` in `src/core/sensitive.ts` lines 53-92 label a changed file that a policy command names directly as kind `policy`, "a file the verification policy's commands run directly".
- Decision `2026-11-14-policy-scripts-are-sensitive-...`:
  - "A job rewrote `check.js` (the policy runs `node check.js`) to print `OK`, and its product change that the real check would have rejected passed `orch verify`." This was a hardening probe, not a production accident.
  - "Nothing is blocked, because editing a verification script is often legitimate."
  - Indirect execution "is the reviewers' to judge".

## E. Timeline, UTC, all 2026-11-26

The post and its figures state every clock time in Pacific time (PST, UTC-8) per Jon's ruling of
2026-12-21: subtract 8 h from the times here and in section C. PR #187's merge becomes 11:26:56 pm
on 2026-11-25; everything else in this table stays on 11-26. In the hand-off table, rows 2, 4, 5,
6, 11, 12 and 14 fall on the previous calendar day (the 6.9 s hand-off is December 9).

| Time     | Event                                                                       |
| -------- | --------------------------------------------------------------------------- |
| 04:14:34 | Ticket 0172 created                                                         |
| 06:01:02 | Its job (job-b9761287) created                                              |
| 06:19:08 | Build commit `0547f18`                                                      |
| 07:26:56 | PR #187 merged (`1fc73aa`); the stop-on-rebuild rule is live once rebuilt   |
| 15:16:59 | Stall 1; resumed 15:38:14                                                   |
| 17:33:41 | Stall 2; resumed 18:31:56                                                   |
| 21:03:15 | Stall 3; resumed 21:14:17                                                   |
| 21:14:48 | Ticket 0181 created                                                         |
| 21:23:26 | Job job-5db3fa28 created                                                    |
| 21:23:53 | spec                                                                        |
| 21:28:09 | build                                                                       |
| 21:52:32 | simplify                                                                    |
| 22:00:05 | pr (PR #199 opened 22:00:41)                                                |
| 22:01:02 | ci (passing 22:10:15)                                                       |
| 22:10:34 | review (three passes by 22:14:28)                                           |
| 22:14:52 | approve                                                                     |
| 22:16:36 | pr                                                                          |
| 22:17:23 | ci                                                                          |
| 22:17:35 | Job completed                                                               |
| 22:18:05 | Merged, `8aaa4e6`                                                           |

Decision filenames use local dates, so "2026-11-25" is 11-26 in UTC.

## F. Terms, caveats, hedges

- **Controller:** the long-lived `orch start` / `do` / `resume` process. **Slot:** its lock scope. **Install root or primary checkout:** the clone the binary runs from. **Build stamp:** commit plus mtime of `dist/build-info.json`.
- **Gap** is the old run's end to the new run's start in the session log. It is not time to the next useful work.
- **A touch reads as a rebuild.** A rebuild from the same commit, or a `touch` of the stamp, also triggers a hand-off (decision 2026-11-25: "that is accepted"). So "rebuild" does not always mean "new code".
- **Lost-work wording.** "No lost work in the 20 of 25 interruptions where it is known", or 12 of 16 for rebuilds alone. "Lost work" is narrowly defined.
- **Non-factory PRs.** 952 of 956 non-merge commits carry a Claude trailer, so the split is factory stages against Claude sessions outside them.
- **"What stops each" is too strong for scripts.** Nothing stops (c); it is labelled only.
- **Policy acceptance does not block benign edits.** A changed policy needs acceptance even when nothing is weakened.
- **Unverified.** The decision record says only that "several jobs ran on orch and delivered". It does not say whether the rule was knowingly broken, so do not assert motive.
- **What will go stale.** The line numbers (`run.ts` is over 3,000 lines), every `orch metrics` total (two controller runs were open during the read), and the 426 / 366 / 323 / 311 counts move on the next merge. Date-stamp them "as of 2026-12-21".
- **Public-repo hygiene.** Raw `orch metrics` and event output contain other repositories' names and local paths. Paste only the excerpts above.

## Validation pass, 2026-12-21 (evening, local)

A second expert pass, read-only in the authority repository, checked the finished draft. Every quote, the `handOff` excerpt, the three decision file names, the Pacific-time timeline and the 16 hand-off rows were confirmed. Corrections:

1. **`main` moved late on 2026-12-21 local.** Two more factory PRs merged that evening, so the counts are now 368 of 428 (86.0%), 313 of 325 since 2026-11-22 (96.3%) and 958 of 962 commits with the trailer. The 366 / 426 / 311 / 323 / 952 / 956 figures are true for all of 2026-12-20 (`main` did not move between 2026-12-17 and the evening of 12-21), so the post dates them "as of December 20". The recovery numbers and the hand-off table are unchanged as of 12-21. The first post in the series states the same counts "as of December 21" and needs the same date.
2. **The four `limit-wait` interruptions were outage waits, not usage-limit waits.** `limit-wait` covers waits of kind limit, rate, outage or probe; all four rows are coded outage.
3. **A job's tests are not "no say in the verdict".** The checks run the worktree's tests, and changed tests, test configuration and package manifests are labeled as sensitive changes for the reviewers (not blocked). The first figure's file box now reads `src/` only, and the scripts paragraph says so.
4. **Three of the 12 hand-offs with a known job set had no job in flight.** "Lost work" counts a stage that was interrupted and redone.
5. **Nesting depth of three is read from the session log**, not observed live.
6. **The excerpt needed `const clock = o.clock ?? Date.now;`** or `clock()` is undefined in it.

Left for the author (not changed in the post):

- "at least two of them had to" (PRs #419, #420): nothing in orch forbids a factory job proposing a policy change that a person accepts (ticket 0270 did exactly that), and PR #420 raised the product's timeout cap, not only orch's own policy.
- Ticket 0523: the quoted stop was a policy-acceptance stop; the key did not ship in that job's PR but in follow-up tickets.
- Factory jobs had already merged two PRs into orch before the rule was written; the record's "several jobs" includes those.
- The `orch metrics` line in the post is cut before "; most commands to continue: 2".

## Follow-up, 2026-12-22 (author's decisions)

- **PRs #419 and #420.** "at least two of them had to" now reads "two of them I did outside it on purpose", which settles the first item left for the author above.
- **Fewer numbers.** The post now states the merge shares in words (about six in seven over the whole history to December 20, nearly all since November 22, all but a handful of non-merge commits with a Claude co-author line) and the lost-work result as "no lost work and no duplicated jobs in the interruptions where it is known, which is four in five of them". The counts in B6 remain the source. The stall timeline and the 16 hand-off gaps stay exact.
- **Figures.** The three figures were redrawn 360 wide for phones, same data, all times Pacific. The hand-off dots are drawn in the text color so they hold contrast in both themes.

## G. Visuals

1. **Who judges what.** Two columns.
   - Left, "primary checkout, `main`": `main` -> `npm run build` -> `dist/` (stamped) -> the installed `orch`, plus agents and skills installed from here.
   - Right, "job worktree, branch `factory/job-...`": `src/`, tests, `factory.json`, `.github/workflows/`.
   - Solid arrows left to right: "gates and stage transitions", "reviewer and builder prompts", "policy read at the merge base" (draw the merge base as a commit on `main` that the branch forks from).
   - One arrow inside the right column: "branch code runs only as the thing under test".
   - Two dashed arrows right to left, each through a person icon: "`factory.json` change: accept on the dashboard" and "workflow change: person clicks Merge".
   - One dotted, labelled arrow: "script the policy runs: labelled, reviewers must name it".
2. **Timeline strip, 2026-11-26, 04:00 to 23:00 UTC.**
   - Markers: 07:26 "stop-on-rebuild merged"; 21:14:48 "ticket 0181"; 22:18:05 "merged".
   - Three idle bars: 15:17-15:38 (21 min), 17:34-18:32 (58 min), 21:03-21:14 (11 min).
   - A segmented bar from 21:23:26 to 22:18:05 using the stage starts in E.
   - Optional annotation: "about 90 min idle; fix in 63 min".
3. **Hand-off sequence.** Two lifelines, "old build (parent)" and "new build (child)", with the slot lock as a token.
   - Parent: check finds the stamp changed -> save the session unfinished -> release the lock -> spawn `orch resume` in the foreground -> wait only -> exit with the child's code.
   - Child: take the lock -> write its PID -> continue the tickets in flight.
   - Show a visible gap where nobody holds the lock (never two holders).
   - Inset: three nested boxes for "one waiting parent per rebuild; deepest seen: 3".
   - Side branch: "child exits non-zero within 10 s: reported, not retried".
4. **Dot plot of the 16 gaps.** Use the table in B6.
   - x: date, 2026-11-29 to 2026-12-16, or a one-dimensional strip. y: seconds, 0 to 8.
   - Median line at 2.8 s; label the 6.9 s outlier (2026-12-10).
   - Hollow dots for the four rows where lost work is unknown (rows 1-4).
   - Optional contrast: the three hand-typed resumes at 662, 1,275 and 3,495 s, on a log axis or as a text note. These are from job events, not the Recovery table.
5. **Share bar (optional).** Two bars: all time, 366 factory and 60 other of 426; since 2026-11-22, 311 and 12 of 323. Legend: "factory job branches" and "Claude sessions outside the factory's stages".
6. **Small diff figure.** The `da095bf` change to `CLAUDE.md`, old and new first sentences from B1.
