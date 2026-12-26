# Domain brief: "Enforced versus cooperative" (orch)

Expert pass run inside the orch repository on 2026-12-21, read-only. Everything below was verified at HEAD `8e49be1` (2026-12-17 17:38 -0800, clean tree). Each fact is tagged [read], [ran] or [inferred]. Paths are relative to the orch repository, and decision-record line numbers are file-local.

Two findings change what the post can say:

- **Decision 039 has a recorded exception.** Under `verification.authority: "ci"` (which orch's own repository uses), verified but unapproved commits reach a draft PR. "Only approved commits leave the machine" is no longer literally true; details in section 5.
- **Several "reserved for a person" items are only partly enforced.** An agent on the same machine can technically do (a), (c), (d) and (e); the records say so themselves. Only the stops are enforced. Details in section 7.

## 1. Two definitions

Verified at HEAD, `docs/completion.md:209-211` [read]:

> This is the one list of what code enforces and what rests on agent behaviour. **Enforced** means a command refuses, or the database rejects, the wrong thing. **Cooperative** means it is stated in prose for an agent to follow and at most made visible afterwards; nothing prevents it.

- Line 212 follows: "[Decision 040](decisions/040-what-stays-cooperative.md) is the origin of the cooperative rows." [read]
- Do not quote the first sentence ("the one list"), per the post's rule.
- The section was first written in `1371e26` (2026-11-28, ticket 0295). [ran]

## 2. The rule behind it

- `CLAUDE.md:129` [read]: "Any rule that matters is enforced in TypeScript first and described in prose second." It continues: "`tests/skill-contract.test.ts` keeps roles, agent frontmatter, and the reference templates consistent with the code."
- The sentence first appears in `9f0a9a4` (2026-11-13 01:04 -0800, "Phase 3B"). [ran]
- `CLAUDE.md:131` is a usable second line [read]: "Workflow state transitions are enforced in TypeScript, never only in skill prose."
- `CLAUDE.md:138` [read]: "Gates recompute validity from `core/verification.ts`; never add a flag that skips one."
- Decision 026, `docs/decisions/026-orch-factory-next-is-the-skill-s-oracle.md:3-6` [read]: "The coordinating Claude session never reasons about workflow state. [...] The skill prose is therefore short and the behaviour is testable without a model." Also from `9f0a9a4`. [ran]

## 3. The table

`docs/completion.md:214-239` has 24 rows: 15 enforced (lines 216-230) and 9 cooperative (lines 231-239). Verified at HEAD. [read]

Telling rows, with verbatim guarantee text [read]:

| line | guarantee | kind | source column, shortened |
| --- | --- | --- | --- |
| 216 | Only a legal stage transition happens | enforced | `transition` in `src/core/workflow.ts` |
| 217 | A stage completes only with its validated, registered artifact | enforced | `checkArtifact`; `addArtifact` and `transitionGuarded` in `src/ops/gates.ts` |
| 218 | One owner per job; a stale or foreign token is refused | enforced | `assertOwner`; `authorize` |
| 219 | One unfinished job per ticket | enforced | unique index `jobs_active_ticket_idx` (the database rejects it) |
| 220 | Checks are run by `orch`, from the policy at the merge base, and their validity is recomputed at every gate | enforced | `verifyJob`, `runInvalidReason` |
| 221 | A policy a job proposed runs only after a person accepts it | enforced | `authorizePolicy` in `src/storage/verification.ts` |
| 224 | A review round cannot complete with a reviewer's committed or outstanding change | enforced | `recordVerdict` and `transitionGuarded` in `src/ops/gates.ts`; `requireClean` in `src/ops/tree.ts` |
| 226 | A merge happens only at the head CI passed, containing the base's tip, where the user opted in | enforced | `mergeDecision`; `mergeJob` and `mergeAuthorized` |
| 228 | A PR that changes `.github/workflows/` is merged only by a person | enforced | `touchesWorkflows` and `mergeDecision` |
| 230 | A review consolidation or PR body must name every sensitive change in the diff | enforced | `requireSensitiveSection` in `src/ops/gates.ts` |
| 231 | A sensitive change is not made | cooperative | 042: "the change is labelled for review, never blocked" |
| 232 | No process writes outside its job's worktree or into the database file | cooperative | 040: "such a write is not counted as progress, but it is not prevented" |
| 234 | Reviewers read the logs they are given and rerun tests rather than trusting `build.md` | cooperative | 040 |
| 235 | Builders do not weaken tests | cooperative | 040; "visible afterwards: the sensitive-path label" |
| 237 | The coordinator runs `check-readonly` and `fail` when it trips | cooperative | 040; "`checkReadonly` in `src/ops/factory.ts` (diagnostic)" |
| 239 | A session edits only a checkout no other live session holds | cooperative | 060: "the hook refuses Edit and Write; Bash writes and any process that does not ask are not stopped" |

The other enforced rows are 222 (regression test), 223 (every required reviewer, same commit), 225 (recorded base merge), 227 (a merge counts once GitHub confirms) and 229 (one controller per repository). [read]

**Decision 042**, `docs/decisions/042-sensitive-paths-are-labelled-not-blocked.md:9-10` [read]: "A generalized policy language was rejected: a reviewer reading the diff is the control, the CLI just makes sure the diff is on the table." First written in `930d450`, 2026-11-13 09:37 -0800. [ran]

**Decision 040 opening**, `docs/decisions/040-what-stays-cooperative.md:3-5` [read]: "The CLI cannot stop a process from writing into any directory or the database file. It can only decline to treat such writes as progress. Things that rest on agent behaviour, listed so nobody mistakes them for enforced: [...]"

- Second paragraph, lines 13-15 [read]: "A session runs as the user in a worktree of the user's repository, so it can also write a Git hook or a Git config entry (for example a `core.fsmonitor` command) that the user's own Git later runs; orch claims no boundary there and neither detects nor prevents such writes."
- First written in `bd7a42c`, 2026-11-13 08:03 -0800 ("Phase 5A: audit and harden factory invariants"). [ran]

**What the enforced half of the pair prints** (`src/ops/gates.ts:97-105`) [read]:

- `` `${rel} needs a "Sensitive changes" section covering: ...` ``
- `` `${rel}: the Sensitive changes section does not mention ${missing.join(', ')}` ``

The check is a heading regex plus `text.includes(path)`: presence, not judgment. That is exactly the split between the two rows.

## 4. Reviewers are read-only: three steps

**Step 1: tool restriction (2026-11-13 01:04 -0800, `9f0a9a4`).**

- Decision 028, whole text, `docs/decisions/028-reviewers-are-read-only-enforced-two-ways.md:3-6` [read]: "Reviewer and approver agents have no `Edit` tool, and the plan carries a worktree fingerprint (HEAD plus the sorted dirty-file list) that `orch factory check-readonly` compares after the round. A changed worktree fails the round rather than letting a reviewer's edit slip into the diff. This does not stop a process with filesystem access from writing anywhere; it detects it."
- Agent files today: all six `agents/factory-reviewer-*.md` have `tools: Read, Grep, Glob, Bash, Write` at line 4. No Edit; Write and Bash present. Confirmed. [ran]
- The approver, simplifier, spec challenger and spec writer have the same tool line; builders have `Read, Edit, Write, Bash, Grep, Glob`. [ran]
- Reviewer prose, `agents/factory-reviewer-correctness.md:14-18` [read]: "Read-only on code. [...] Never edit, commit, stash, checkout, or create files in the worktree; the coordinator fingerprints the worktree and fails the round if it changes. Write only your review file [...]"
- Kind: the missing tool is a real harness restriction, but it cannot stop Write or Bash from changing a source file. The rule "do not edit code" therefore stays cooperative. [inferred]

**Step 2: a check the coordinator is asked to run (same decision 028).**

- The command still exists: `orch factory check-readonly <id> --fingerprint <f>`, "Exit 1 if the worktree changed since the plan was taken". [ran: `orch factory --help`]
- Code: `checkReadonly`, `src/ops/factory.ts:1274`. [read]
- Its refusal [read]: "Worktree changed during a read-only step (HEAD ..., dirty: ...). Reviewers must not modify code; inspect the changes, revert or commit them deliberately, then rerun the round."
- The skill still asks for it, `skills/factory/SKILL.md:410` [read]: "If `orch factory check-readonly` exits 1, the round failed: `orch job transition <id> fail`."
- Kind: cooperative. It is still row 237 of the table.
- What it could not stop, decision 037 (`docs/decisions/037-evidence-is-pinned-to-a-commit.md:3-6`, `bd7a42c`, 2026-11-13 08:03 -0800) [read]: "Reviews used to be recorded against "the worktree", and `check-readonly` compared a fingerprint only if the coordinator ran it. That left three holes: reviewers could read different commits while the builder kept committing, a commit after the last verdict was still accepted, and a dirty file whose _content_ changed between reviewers kept the same fingerprint."

**Step 3: a property of the transition.**

- The mechanism landed with decision 037 (2026-11-13). Lines 6-11 [read]: "Now `artifacts.head` and `reviews.head` record the worktree HEAD; `src/ops/gates.ts` [...] refuses `build.md`, review verdicts, and `decision.md` from a dirty worktree, and refuses to complete `build`, `review`, or `approve` unless HEAD still equals the recorded head and the tree is clean. The pure `transition` separately rejects a round whose verdicts name different heads, so bypassing the gate does not help."
- It was named as the read-only enforcement on 2026-11-16 (`b8684ae`, 22:24 -0800), in `docs/decisions/2026-11-16-reviewer-read-only-is-enforced-at-round-completion.md` [read]:
  - Lines 3-5: "**Decision.** No new mechanism. A review round cannot complete with PASS if a reviewer left a committed change or an outstanding non-ignored change, because the existing gates already refuse both:"
  - Lines 13-15: "**Outstanding change.** `recordVerdict` calls `requireClean` before recording a verdict, and `transitionGuarded` calls it again at completion. Both use `git status --porcelain --untracked-files=all`, so tracked edits and untracked files count."
  - Lines 17-19: "This supersedes, by reference, the line in decision 40 that describes `orch factory check-readonly` (decision 28) as the enforcement: check-readonly remains a diagnostic, and the completion gate is strictly stronger for the final state."
  - Lines 21-25, accepted on purpose: "An edit that is fully reverted before completion (same HEAD, clean tree, including a commit undone before any verdict, a stash, or a new local branch) leaves nothing to deliver, so the round completes. Writes into gitignored paths (`dist/`, `node_modules/`) are not seen by `requireClean` and never reach a commit or push. Detecting either would need filesystem monitoring or new state for no delivery benefit."

Functions that refuse today [read]:

- `recordVerdict`, `src/ops/gates.ts:433-439`, calls `requireClean(info, 'a review verdict must describe a committed state.')`.
- `requireClean`, `src/ops/tree.ts:35-39`, throws `` `Worktree has uncommitted changes (${list}); ${why}` ``.
- `completeGuarded` (the body of `transitionGuarded`'s `complete`), `src/ops/gates.ts:781-833`, calls `requireClean` at line 793 and compares heads at 799-803. Its message: `` `HEAD is ${head7} but ${evidence.what} describe ${head7}; the implementation changed since that evidence was collected. Record it again.` ``
- `verifyReviewers` in `src/core/workflow.ts` is the pure same-head rule.

Tests: three of the four test titles the 2026-11-16 record names exist verbatim at `tests/audit.test.ts:40, 49, 69`. The fourth ("verdicts all given against a commit made after build.md cannot complete the round") was not found under that title at HEAD. Do not say "four named tests". [ran]

## 5. The approved commit: four doors, one predicate

**Decision 039**, `docs/decisions/039-only-approved-commits-leave-the-machine.md:3-5` (`bd7a42c`, 2026-11-13 08:03 -0800) [read]: "`orch gh push` and `orch gh pr create` require the `pr` stage, a registered `DECISION: APPROVE` with a head, and that `git rev-list --no-merges <approved>..HEAD ^<base>` is empty, so the only commits after an approval are base-integration merges."

**The 2026-11-14 record**, `docs/decisions/2026-11-14-delivery-gate-binds-the-approval.md` [read]:

Lines 5-9:

> **Observed (hardening investigation, `3653bcf`).** Decision 39 checked the approved commit only in `orch gh push` and `orch gh pr create`. Completing `pr` and `ci` went through `requireDeliverable`, which checked a clean, verified HEAD under an authorized policy but not the approval. Seven reproductions reached `completed` with a HEAD the approver never saw, using only supported commands and ordinary Git:

Lines 11-17, the seven, verbatim:

- "an extra commit;"
- "a rewind;"
- "a divergence;"
- "an edited merge;"
- "a PR into another base registered with `orch job pr --url`;"
- "a plain `git push` during `ci`;"
- "a job resumed past `approve` that never had a `decision.md`."

Lines 30-34, the fix:

> **The approval check lives inside `requireDeliverable`.** Push, PR creation, `pr` completion, and `ci` completion all call it, so what may leave the machine and what counts as delivered are the same predicate. The check is the one decision 39 described: `DECISION: APPROVE` with a head, HEAD contains it, and only clean base-integration merges follow it. `orch gh push` and `pr create` keep only their pr-stage precondition.

Also in the record [read]:

- Lines 37-38: "**`orch job pr` is removed.**" Line 53, under Rejected: "Keeping `orch job pr` with validation. Nothing in the skill used it."
- Line 47, under Rejected: "A second copy of the approval check in `completeCi`." This is the best single line for "one predicate".
- Lines 50-51, under Rejected: "Requiring UI reviewers at the gate. UI detection belongs to the plan and can be overridden with `--ui`/`--no-ui`, so it stays cooperative."

**Dates [ran].**

- `3653bcf` is the commit the investigation was run against (a merge at 2026-11-14 22:14 -0800). It is not the fix.
- The fix is `98ee947`, "Delivery binds the approval; a review round is the required reviewers on the built commit", 2026-11-15 00:07 -0800: 16 files, 635 insertions, 133 deletions.
- The record's filename says 2026-11-14 and the fix landed seven minutes after local midnight. "The next day" after 039 (2026-11-13) is fair for the finding. "Fixed within two hours" is true by commit times.

**Before and after in code [ran: `git show 98ee947^:...` and `98ee947:...`].**

- Before: `requireDeliverable` in `src/ops/gates.ts` checked a clean tree, the CI head, a valid run and an authorized policy, with no approval check. It was called by ci completion and pr completion. The approval check lived inline in `requireApprovedHead` in `src/ops/github.ts`, used only by push and PR creation.
- After: `requireApproved` is called inside `requireDeliverable`, and `requireApprovedHead` in `github.ts` shrinks to the stage check plus `requireDeliverable(store, job, tree, 'delivering')`.

**The code today (HEAD).** `requireDeliverable` still exists at `src/ops/gates.ts:547`. Its shape has changed in one way: the four doors now call a thin wrapper, `deliveryGate` (`src/ops/gates.ts:585-598`), which calls `requireDeliverable`. [read]

Call sites, the four doors [read]:

| door | function | path |
| --- | --- | --- |
| push (`orch gh push`) | `pushBranch` → `requireApprovedHead` → `deliveryGate(store, job, tree, 'delivering')` | `src/ops/github.ts:149, 157, 141-146` |
| PR creation (`orch gh pr create`) | `ensureDraftPr` → `requireApprovedHead` | `src/ops/github.ts:201, 216` |
| pr-stage completion | `completeGuarded`: `const pass = deliveryGate(store, job, tree);` | `src/ops/gates.ts:834-836` |
| ci-stage completion (`orch gh ci`) | `completeCi`: `const pass = deliveryGate(store, job, requireWorktree(job, 'completing ci'));` | `src/ops/gates.ts:650-654` |

- A fifth caller exists: `deliverableRefusal` (`src/ops/gates.ts:634-642`) calls `requireDeliverable` directly, to get the refusal as text.
- `requireApproved` is called in exactly two places: inside `requireDeliverable` (line 555) and inside `approvalHolds` (line 532), which only asks whether it would pass.

Printable excerpt, `src/ops/gates.ts:547-569` (23 lines, verbatim) [read]:

```ts
export function requireDeliverable(
  store: Store,
  job: Job,
  tree: Tree,
  what = `completing ${job.stage}`,
  preReview = false,
): SkippedRun | null {
  requireClean(tree, `${what} must describe a committed state.`);
  if (!preReview) requireApproved(store, job, tree, what);
  // A fast job has no reviewer behind the build gate; a resume past it must not skip its check.
  if (job.mode === 'fast') requireFastScope(job, tree, what);
  // GitHub's verdict counts only for the commit it was read for.
  if (job.stage === 'ci' && job.ciHead !== tree.head) {
    throw new ValidationError(
      `CI was last observed for ${job.ciHead?.slice(0, 7) ?? 'no commit'} but HEAD is ` +
        `${tree.head.slice(0, 7)}; run orch gh ci ${job.id} again.`,
    );
  }
  const eff = effectivePolicy(job, tree);
  const skip = requireVerified(store, job, tree, what, eff, true);
  requireAuthorizedPolicy(job, tree, what, eff);
  return skip;
}
```

Its doc comment, lines 540-546 [read]: "Delivery (push, PR creation, completing pr or ci) needs a clean HEAD that is the approved commit (plus clean base merges), verified under an authorized policy; `what` names the operation in the refusal. Every delivery path calls this, so the approval binds what is pushed and what counts as delivered alike. `preReview` (only from `deliveryGate`) drops the approval check for the pre-review pass under `ci`; everything else still holds."

Alternative excerpt, the approval check itself, `src/ops/gates.ts:477-496` inside `requireApproved` (20 lines, verbatim) [read]:

```ts
const decision = approvalEvidence(job.mode, listArtifacts(store.db, job.id));
if (!decision?.head) {
  throw new ValidationError(
    `No ${approvalName(job.mode)} recorded against a commit; ${what} is refused.`,
  );
}
if (decision.head === head) return;
const facts = followFacts(path, decision.head, head, job.baseBranch);
if (!facts) {
  throw new ValidationError(
    `HEAD ${head.slice(0, 7)} does not contain the approved commit ${decision.head.slice(0, 7)}; ` +
      `${what} is refused. ${back}`,
  );
}
if (facts.ownCommits === undefined || facts.ownCommits.length > 0) {
  throw new ValidationError(
    `HEAD ${head.slice(0, 7)} has commits that were not approved (approved: ${decision.head.slice(0, 7)}); ` +
      `only base integration merges may follow an approval, so ${what} is refused. ${back}`,
  );
}
```

`back` is "Return the job to review." for a full job. A fourth refusal follows at lines 497-505 for a merge commit with edits that match neither parent: "conflict resolutions are new code." The lookup fails closed, line 521: "// Fail closed: undefined (Git could not answer) refuses."

**The exception the post must not contradict.** `docs/decisions/2026-11-22-ci-authoritative-verification.md:33-35` [read]:

> **Exception to decision 39.** Under `ci`, verified but unapproved commits reach a draft PR (the pre-review pass). The PR stays a draft, nothing merges, and the ready write and completion still need the approval of HEAD.

- Under `ci` authority the stage order is spec → build → simplify → pr → ci → review → approve → pr → ci → completed (same record, lines 10-11). [read]
- Job-7f1bb569 in section 6 ran in exactly this order. [ran]
- Safe wording for the post: "all four doors go through one function, and the approval check exists in one place". Do not claim "nothing unapproved is ever pushed". What still always needs the approval is completion, the ready-for-review write and therefore the merge. [inferred from the record and `isPreReview`, `src/ops/gates.ts:604-610`]

## 6. What a refusal looks like

**Job-7f1bb569** (ticket 0488, orch's own repository) [ran: `orch job events job-7f1bb569 --json --limit 5000`, 193 events]. All timestamps are UTC.

| time (UTC, 2026-12-13) | event | payload |
| --- | --- | --- |
| 12:41:54.834 | `stage.completed` review, round 1 | `changesRequestedBy: [security, correctness, code-quality]`, `blocking: 3` |
| 14:37:35.867 | `verification.regression` 71 | `not-green` (run 1154 recorded CPU `busy: 1` at start) |
| 14:44:41.319 | `verification.regression` 72 | `passed` |
| 14:48:54.402 | `gate.refused` | command `artifact add`, stage `build` |
| 14:48:55.841 | `gate.refused` | command `transition complete`, stage `build` |
| 14:49:04.969 | `artifact.replaced` build.md | `answers: 1.1 fixed, 1.2 fixed, 1.3 fixed`, head `020139b...` |
| 14:49:06.639 | `stage.completed` build, round 1 |  |
| 15:14:38.712 | `pr.merged` | `ok: true`, `verified: true`, `treeMatches: true` |

The two messages, verbatim:

1. `build.md: Findings addressed must answer each blocking finding once as "- <id>: fixed" or "- <id>: declined — <reason>"; not "fixed" or "declined — <reason>": 1.1, 1.2, 1.3`
2. `HEAD is 020139b but build.md describe 033d9b4; the implementation changed since that evidence was collected. Record it again.`

Corrections and cautions:

- **"Eleven seconds" is slightly off.** The corrected artifact landed 10.6 s after the first refusal and 9.1 s after the second. The stage completed 12.2 s after the first. Say "about ten seconds".
- The event is `artifact.replaced`, not `artifact.registered`: build.md already existed from round 0.
- Message 1 contains two em dashes, which is orch's own gate text. The blog bans em dashes in reader-visible text, so either quote only message 2 in full and paraphrase message 1, or treat it as a verbatim terminal record.
- Message 2's grammar ("build.md describe") is real: the template is shared with "round N verdicts describe".

**What the terminal prints.** `src/cli/output.ts:15-25` [read]:

```ts
export function printError(err: unknown, json: boolean): number {
  const code = err instanceof OrchError ? err.exitCode : 1;
  const message = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : 'Error';
  console.error(
    json
      ? JSON.stringify({ error: { type: name, message, exitCode: code } })
      : `${name}: ${message}`,
  );
  return code;
}
```

- The agent would have seen this on stderr with exit code 1: `ValidationError: HEAD is 020139b but build.md describe 033d9b4; the implementation changed since that evidence was collected. Record it again.` [inferred from the code and the recorded message; the terminal output itself is not stored]
- With `--json` the same goes to stderr as `{"error":{"type":"ValidationError","message":"...","exitCode":1}}`.

**Exit-code contract**, `CLAUDE.md:244-246` [read]: "Exit codes: 0 success, 1 failed check / validation / illegal transition, 2 usage error, 3 not found, 4 ownership (another owner, bad token, stale revision). Throw an `OrchError` subclass from `src/core/errors.ts`; `main.ts` maps it."

**Why refusals are on the record.** `docs/decisions/2026-12-08-gate-refusals-on-the-job.md` (`b91f13c`, ticket 0041) [read]:

- Lines 17-19: "**Why.** A session that was refused could still claim it registered the artifact, and the job's history had nothing to contradict it. What a session tried and was refused is part of the job's record, not only of a transcript."
- Line 21: "Evidence only, like `runner.session`: no rule, metric, attribution, retake, mail, or board blocker reads it."
- Mechanism: `recordingRefusal`, `src/ops/gates.ts:299-323`. It covers only `artifact add`, `review record` and `transition complete`, and only exit-1 errors.
- Not covered: `orch gh ci`, `orch gh push`, `orch gh pr create`, `orch job artifact resync`, merge refusals and ownership refusals (exit 4). The count below is therefore a floor on gate refusals. In particular, a push or PR-creation refusal by the approval predicate is not counted.

**Recount [ran: one pass over all 493 jobs' events; aggregates only].**

The report's numbers are confirmed for its window (jobs created 2026-12-08T19:23Z through 2026-12-17): 78 `gate.refused` events on 31 of 124 jobs.

- Today, with no upper bound: 81 events on 33 of 130 jobs. The latest job was created 2026-12-22T03:03Z and a controller was running, so the numbers will move.
- First refusal ever recorded: 2026-12-08T22:01:50Z.
- By command (window): `artifact add` 41, `transition complete` 29, `review record` 8.
- By stage: review 36, pr 23, build 16, approve 2, simplify 1.
- Per refusing job: maximum 8, median 2; 5 of the 31 jobs had exactly one.

By kind, for a possible bar chart (window, n = 78):

| count | kind (generic label) | command |
| --- | --- | --- |
| 24 | Sensitive changes not named (10 section missing, 14 a path not mentioned) | artifact add |
| 9 | Completing pr with no pr.md registered | transition complete |
| 9 | Completing review with no consolidated.md registered | transition complete |
| 7 | Blocking findings not answered one by one in build.md | artifact add |
| 6 | Review file not found when recording a verdict | review record |
| 6 | Artifact missing a required section (4 "Findings", 2 "Known limitations") | artifact add |
| 5 | HEAD moved since the evidence was recorded | transition complete |
| 3 | Verification policy changed without a person's acceptance | transition complete |
| 3 | build.md lacks accessibility checks for a UI diff | artifact add |
| 3 | Verdict recorded outside the review stage | review record |
| 3 | Other (verdicts and build on different commits 1; a reviewer still pending 1; completing build with no build.md 1) | transition complete |

Differences from the earlier report's table: review file not found is 6 (report: 5); missing required section is 6 (report: 4, counting only "Findings"); the sensitive group is exactly 24 (report: "about 23").

## 7. Decisions reserved for a person

In every case, what is enforced is that orch's own code paths stop and wait. What is not enforced is that the hand answering is a person's: orch has no person identity. The records say so, and those sentences are quoted below.

**(a) Turning on unattended merge per repository.**

- Mechanism: `mergeAuthorized`, `src/ops/merge.ts:183-185`: `return loadConfig(store).mergeRepos.includes(repo);`. `mergeJob` passes `authorized: input.mode === 'dashboard' || mergeAuthorized(store, job.repo)` (line 367). The pure `mergeDecision` (`src/core/workflow.ts:1588`) blocks at lines 1649-1655. [read]
- Refusal text [read]: `` `${job.repo} leaves the merge to a person (Merge on the dashboard); to let orch merge it: orch factory config merge enable --repo <path>` ``, code `not-authorized`.
- Record: `docs/decisions/2026-11-20-orch-job-merge.md` [read]: "It is off by default, nothing turns it on implicitly, and no file inside a repository is consulted. The opt-in lifts no gate."
- `CLAUDE.md:100-101` [read]: "Callers other than the dashboard need the repository in the user's `mergeRepos` (`orch factory config merge`); never read that from a repository file."
- Since 2026-12-02 (`docs/decisions/2026-12-02-merge-permission-does-not-gate-dispatch.md`) the opt-in gates only the merge. Without it the job still runs to a ready PR and stops at `needs-human` / `not-authorized`. [read]
- Could an agent do it? Yes. `orch factory config merge enable` has no person check, and the user config is an ordinary file. Same record, Limits [read]: "Anyone who can run `orch` can opt a repository in: the opt-in separates repositories, not people."
- Safe claim: off by default, per repository, stored outside every repository, so nothing a job commits can turn it on. Do not claim an agent cannot turn it on.

**(b) Merging a PR that changes `.github/workflows/`.**

- Mechanism: `touchesWorkflows` plus `mergeDecision`, `src/core/workflow.ts:1636-1642`: `if (facts.changesWorkflows && !facts.byHuman)`. `byHuman` is `input.mode === 'dashboard'` (`src/ops/merge.ts:370`). [read]
- Refusal text [read]: "the PR changes .github/workflows/ (or that could not be checked), which decides what CI runs; only a human merges it (Merge on the dashboard)", code `workflow-changed`.
- Record: `docs/decisions/2026-11-22-workflow-changes-need-a-human-merge.md` (`6846392`) [read]:
  - Lines 5-7: "It is checked after `head-changed` and before `not-authorized`, so `mergeRepos` does not lift it [...] The rule applies to every repository, whatever its verification authority."
  - Lines 43-46: "**Exception to decision 042.** [...] This is the one place a path blocks, and only at merge authorization".
  - Lines 52-55: "Requiring a human click for exactly these files keeps the judge out of the defendant's hands without blocking any other change. The check reads the PR's files from GitHub at merge time, so nothing in the PR or the local clone (a file, a setting, a policy, a ref) can turn it off".
- It fails closed when GitHub's file list cannot be read or its count does not match (lines 15-23). [read]
- Could an agent do it? Not through `orch job merge` or the controller, even with the opt-in. This is the strongest of the five. Residual: "a human click" is technically a dashboard POST behind a CSRF token, and an agent with `gh` credentials could merge on GitHub directly, outside orch. Decision 040 applies. [inferred]

**(c) Accepting a change to the verification policy (`factory.json`).**

- Mechanism: the effective policy is read from the merge base, "which the job cannot have authored" (decision 041, lines 9-10). `requireAuthorizedPolicy`, `src/ops/gates.ts:203-220`, runs at approve completion (line 828) and inside `requireDeliverable` (line 567), so on all four doors. Acceptance is `authorizePolicy` (`src/storage/verification.ts:329`), reached only from the dashboard action `accept-policy` (`src/ops/actions.ts:1062-1070`). There is no CLI command for it. [read, ran: grep of `src/cli`]
- Refusal text [read]: `` `${what} is refused: the worktree's factory.json changes the verification policy (added: ...; removed: ...; modified: ...). A human must accept it (dashboard: accept-policy) or the change must be reverted.` ``
- It fired 3 times in the window above. [ran]
- Could an agent do it? Not with any `orch` command. Residual: the dashboard is unauthenticated on loopback (decision 035: "There is no authentication because the server is single-user on loopback"), guarded by "a per-process CSRF token that only the page can fetch". A local process that fetches that token is outside the guard.

**(d) Accepting acceptance items.**

- Mechanism: completing `pr` is refused while an item is not produced for HEAD. `mergeDecision` blocks with `awaiting-acceptance` at `src/core/workflow.ts:1633-1635`, before the workflow and authorization checks. The comment there [read]: "A person's acceptance is for this head's evidence; nobody merges past it, a human click included". `assertPerson`, `src/ops/acceptance.ts:281-295`, guards the CLI.
- Refusal text, exit 4 (`OwnershipError`) [read]: "Acceptance items are decided by a person, not by a factory session: refused inside the session of <job> (ORCH_JOB). The person decides on the dashboard panel or from their own terminal."
- Record: `docs/decisions/2026-12-05-acceptance-items-gate-the-merge.md` (`03af720`, ticket 0376), lines 70-75 [read]: "**A session is not the person.** `orch job accept` and `orch job reject` take no token, so `assertPerson` in `src/ops/acceptance.ts` refuses them (exit 4, nothing recorded) where the caller is known to be a factory session: `ORCH_JOB` is set (the controller sets it for its child), or the acting session is the one that holds the job. The dashboard's actions stay behind its CSRF token. This is the one check orch can make without a person identity; a session that clears its own environment is outside it, as is any process that can read the dashboard's token."
- `CLAUDE.md:90` [read]: "Never add a way to remove an item or to merge past one."
- Could an agent do it? Yes, by clearing `ORCH_JOB`. The record says so in as many words. Quote it.

**(e) Deciding an escalation.**

- Mechanism: a job in `needs-human` has status `blocked`. The pure `transition` refuses to start it (`src/core/workflow.ts:780`: `reject('resume with --to <stage> first')`). The plan's step is `needs-human` with the reason "A human must decide. Report the blocking reason and stop." (`src/ops/factory.ts:658-668`). The controller releases the job and passes the ticket over (`docs/operations.md:805-830`). [read]
- The answers are a closed set, each an existing action, `docs/decisions/2026-11-23-needs-human-choices.md` [read]: "There is no new transition and no free-form instruction to the next agent." And: "an answer cannot do anything a human clicking the matching control could not."
- For ticket dispositions, `docs/decisions/2026-12-05-escalation-brief-and-ticket-dispositions.md` [read]: "It is always a person's explicit choice, on the dashboard or with `orch job answer`, and never a job finishing on its own: no code path applies a disposition without an answer, the controller never answers".
- Could an agent do it? Yes. `orch factory resume <job> --to <stage>` and `orch job answer` are ordinary CLI commands with no `assertPerson`-style check. [ran: help text; read: no guard found]
- What holds regardless: a resume skips no gate. Decision 039 [read]: "`pr complete` also requires the approval, so a human `resume --to pr` cannot finish a job the approver never passed". Resuming to `completed` is restricted by `cannotAcceptDelivery`.
- Safe claim: orch stops and never answers its own escalation; continuing is a deliberate command, and the gates still apply after it.

One sentence that covers all five honestly [inferred]: orch's own loop cannot take these steps; a process that goes around orch's commands can, and decision 040 says that.

The README's own list for this section, `README.md:52-55` and `173-179` [read]: "**What a person decides.** Turning on unattended merge per repository, merging a PR that changes `.github/workflows/` or that the repository's own review check holds for a person [...]". And: "Merging where you have not opted in or where the repository's `humanReview` command asks for a person; accepting a verification policy; deciding an escalation (an approver's `ESCALATE`, a spent review or CI repair budget, a second merge conflict); accepting a ticket's acceptance items; post-merge steps; answering `question` tickets; restarting after a stop."

There is a sixth reserved decision since 2026-12-11, `human-review-required` (`src/core/workflow.ts:1643-1648`). Mention it or leave it out, but do not say "the five". [read]

## 8. What is still only asked for

The nine cooperative rows, verbatim, `docs/completion.md:231-239` [read]:

1. "A sensitive change is not made"
2. "No process writes outside its job's worktree or into the database file"
3. "Subagents stay inside the worktree" (visible afterwards: "the plan reports dirty files in the initiating checkout")
4. "Reviewers read the logs they are given and rerun tests rather than trusting `build.md`"
5. "Builders do not weaken tests"
6. "`orch doctor` is run, so stale managed agent copies are noticed"
7. "The coordinator runs `check-readonly` and `fail` when it trips"
8. "A session records itself on its job"
9. "A session edits only a checkout no other live session holds"

Rules the decision records call cooperative, outside the table [read]:

- `docs/decisions/2026-11-17-spec-challenger-gates-the-spec.md:19-23`: "**Limits.** The "revise once, then escalate" bound is cooperative: the plan stops after `spec-review-2.md`, but `--replace` on it [...] is not capped in code, so a misbehaving coordinator could loop. Correctness still holds, since a PASS must match the current spec; only cost is unbounded. Code cannot prove the challenger ran as a separate subagent; that is the same trust as for code reviewers."
- The 2026-11-14 record, lines 50-51: UI reviewers joining "stays cooperative" (`--ui`/`--no-ui`).
- Decision 060, lines 35-36: "What remains cooperative: Bash writes and any process that does not ask are not stopped".

Two framing lines for "a gate checks presence, not quality" [read]:

- `docs/operations.md:1363-1365`: "Labelling is not prevention: the policy fixes which commands run, not what the job's scripts do, and a reason is checked for presence, not quality."
- `README.md:46-48`: "`orch` checks that they exist, have the required structure, describe the verified commit, and that reviewers did not edit the code; it cannot check that they are right."

## Optional: 3 of 28

Commit `38e2de3`, 2026-11-14 00:48:57 -0800, "Reviewer agents: the review file is the deliverable, not the reply". Body verbatim [ran]:

> Phase 1 validation (A01, A05) saw three of 28 reviewer runs return the review inline because the harness discourages unrequested report files; each needed a correction message before the verdict could be recorded. Say so in every reviewer agent and keep the files consistent with a contract test.

- 8 files, 19 insertions, 1 deletion: 2 lines in each of 7 reviewer agents, plus the test.
- One of the seven agents (web-platform) was dropped on 2026-11-24, so six carry the line today, each at line 98-99 [ran]: "The review file is the deliverable: the coordinator and `orch` read the file, not your reply. Write it even if your harness discourages report files; answer with a two-line summary only."

The test today, `tests/skill-contract.test.ts:64-75`, verbatim [read]:

```ts
  it('reviewers and the approver cannot edit code; the builder can', () => {
    const tools = (agent: string) =>
      (frontmatter(join(agentsDir, `${agent}.md`))['tools'] ?? '').split(/,\s*/);
    for (const r of ROLES.filter((x) => x.kind === 'review')) {
      expect(tools(r.agent)).not.toContain('Edit');
      expect(tools(r.agent)).toContain('Write'); // its own review artifact
      const text = readFileSync(join(agentsDir, `${r.agent}.md`), 'utf8');
      expect(text).toContain('VERDICT');
      // Validation runs saw reviewers answer inline instead of writing the file when the harness
      // discouraged report files; every agent that writes an artifact says the file is the deliverable.
      expect(text).toContain('The review file is the deliverable');
    }
```

- The earlier report's five-line version dropped the two comment lines; this is the current text. The same test pins the tool restriction of step 1.
- The failure still happens and is still refused: 6 "review file not found" refusals in the window (8 to date). [ran]

## (i) Strongest story, and what the outline missed

- **The spine holds.** The rule was already "enforced", at two doors of four. The fix moved an existing check into the one function all four already called; it added no new check. The rejected alternative, "A second copy of the approval check in `completeCi`", is the design lesson in one line.
- **The predicate kept paying.** Later rules were added inside the same function and reached all four doors at once: fast-job scope (`requireFastScope`), the policy check and the CI-head check. The 2026-11-22 exception was also made in one place (`preReview`) instead of four. [read]
- **The same move recurs, and the codebase says so.** `CLAUDE.md:93-94`: "Its rule is the pure `mergeDecision` in `core/workflow.ts` [...] add a merge condition there, never in a caller or a skill." `CLAUDE.md:146-147`: "add a condition there, never a second exemption". `CLAUDE.md:91`: "Merging is one operation: `mergeJob` [...] the only caller of `mergePr`". "One predicate" is a repository-wide habit. [read]
- **Belt and braces.** The same rule sits in the Git-aware gate and again in the pure function: "so bypassing the gate does not help" (037); "so the pure rule refuses mixed heads even if the gate is bypassed" (2026-11-16).
- **Refusals are instructions.** Nearly every message ends with the fix: "Record it again.", "Return the job to review.", "run orch gh ci <job> again.", "A human must accept it (dashboard: accept-policy) or the change must be reverted."
- **Most refusals are format, not safety.** 24 of 78 are "name the sensitive files", and 18 are a stage completed before its artifact was registered. Only 5 are "HEAD moved" and 3 are policy changes. The gates mostly do clerical correction in about ten seconds, and the rare serious refusal looks the same.
- **Step 3 of the reviewer story needed no new code.** The 2026-11-16 record opens "No new mechanism".
- **The count cannot show the four doors working.** Push and PR-creation refusals are not recorded as `gate.refused`. Do not imply the 78 include approval refusals at push.

## (ii) Corrections to the earlier reports

1. "Eleven seconds later" is about ten (10.6 s from the first refusal, 9.1 s from the second), and the event is `artifact.replaced`.
2. Decision 039 has had a recorded exception since 2026-11-22: the pre-review pass under `ci`. The reports do not mention it.
3. The four doors call `deliveryGate`, which calls `requireDeliverable`. The function still exists under its name, and `requireApproved` is the approval check inside it.
4. The fix commit is `98ee947`, 2026-11-15 00:07 -0800. `3653bcf` is the commit that was investigated.
5. Reviewer agents: seven were edited in `38e2de3`, six exist today.
6. Refusal breakdown: review file not found is 6, missing section is 6, the sensitive group is exactly 24.
7. The "20 adversarial cases" in `tests/audit.test.ts` belong to the Phase 5A commit `bd7a42c`, confirmed in its message. Today the cases are split: `tests/audit.test.ts` has 15 `it(` blocks and `tests/audit-delivery.test.ts` has 10. [ran]
8. One of the four test titles in the 2026-11-16 record is not present at HEAD under that name.
9. "Decisions reserved for a person, each enforced in code" overclaims for (a), (d) and (e), and partly for (c). See section 7.
10. By the three-step framing of the reviewer story, 037 is where step 3's mechanism landed (2026-11-13), and 2026-11-16 is where it was recognized as the read-only enforcement.

## (iii) Terminology and caveats to keep

- "Enforced" means orch's commands refuse, or the database rejects. It never means the operating system prevents. Decision 040's first two sentences bound every claim.
- "Cooperative" is the repository's word: stated in prose, "at most made visible afterwards".
- Say "a table in the docs", never "the one list" or "complete".
- Use "gate", "refusal" and "predicate". A "door" is the post's metaphor; the code says "delivery path".
- "Approved commit" means the commit `decision.md` (DECISION: APPROVE) was registered against, plus clean base-integration merges. For a fast job the approval evidence is `build.md`, and there is no reviewer.
- A "person" or "human click" technically means the dashboard on loopback behind a CSRF token, or a CLI call that is not known to be a factory session.
- Timestamps in events are UTC; commit times are -0800.
- `gate.refused` is evidence only, covers three commands, and has existed since 2026-12-08.
- Privacy: refusal messages from other repositories carry their paths. Use only the job-7f1bb569 messages. Event payloads also contain repository identities; do not paste raw events.

## (iv) Visual semantics

**Visual A: four doors, one predicate.**

Before (2026-11-13, decision 039, through `98ee947^`):

| door | checked clean, verified, authorized policy | checked the approval binds HEAD |
| --- | --- | --- |
| push | yes | yes (inline in `github.ts`) |
| PR creation | yes | yes (same inline check) |
| pr completion | yes (`requireDeliverable`) | no (only that an APPROVE was registered, not that HEAD is it) |
| ci completion | yes (`requireDeliverable`) | no |

The seven routes in plain words. The mapping to the two unchecked doors is an inference; the record lists the seven without assigning them:

1. Commit again after approval, then complete.
2. Rewind the branch to an earlier commit.
3. Diverge: replace the history with a different line.
4. Edit inside a merge commit.
5. Register a PR that targets another base (`orch job pr --url`).
6. Push with plain `git push` during ci, bypassing `orch gh push`.
7. Resume a job past approve when it never had a `decision.md`.

After (`98ee947`, 2026-11-15 00:07 -0800): all four doors call one function, and the approval check lives only inside it. The command behind route 5 was deleted. A foreign PR is escalated by `orch gh ci`.

Today: the same picture with one extra box, door → `deliveryGate` → `requireDeliverable` → `requireApproved`. For full accuracy, add a footnote: under `ci` authority a first pass pushes verified, unapproved code to a draft PR, and completion still requires the approval.

**Visual B: reviewers are read-only, three steps.**

| step | date | mechanism | kind | what it could not stop |
| --- | --- | --- | --- | --- |
| 1 | 2026-11-13 (decision 028, `9f0a9a4`) | Reviewer agents have no Edit tool | the tool list is real; the rule stays cooperative | Write and Bash can still change code: "This does not stop a process with filesystem access from writing anywhere; it detects it." |
| 2 | 2026-11-13 (decision 028) | The coordinator is asked to run `orch factory check-readonly` against a fingerprint (HEAD plus dirty-file list) | cooperative | It ran "only if the coordinator ran it"; a commit after the last verdict was accepted; a dirty file whose content changed kept the same fingerprint (037) |
| 3 | mechanism 2026-11-13 08:03 (decision 037, `bd7a42c`); named as the read-only rule 2026-11-16 | A verdict is refused on a dirty tree (`recordVerdict` → `requireClean`); the round cannot complete unless HEAD equals the reviewed commit and the tree is clean (`transitionGuarded`, `verifyReviewers`) | enforced | Accepted on purpose: an edit fully reverted before completion, and writes into gitignored paths |

Step 2 did not go away. It is still in the skill and still row 237 of the table, labelled "diagnostic".

The refusal-by-kind table in section 6 is solid for the stated window (n = 78, 31 of 124 jobs) and can go straight into a bar chart. State the window and that it covers three commands only.

## Validation pass on the finished draft (2026-12-21)

Second expert pass, read-only, on the finished draft. The local checkout was still at `8e49be1`; the remote main was six commits ahead, with no change to any file the post quotes or links. Recounted in this pass: the job-7f1bb569 timeline and every `gate.refused` event (aggregates only). All quotes, the 24-row table, the code excerpt, the dates and the counts were confirmed.

Corrected in the post:

1. **Which checks joined the predicate after the fix.** The CI-head check (`6a607ee`, 2026-11-13) and `requireAuthorizedPolicy` (`930d450`, 2026-11-13) were already inside `requireDeliverable` before `98ee947`. Added afterwards: `requireFastScope` (`dfb5ec5`, 2026-11-23), the `preReview` flag (`6846392`, 2026-11-22) and the base-merge skip return (`6e9f0d0`, 2026-12-11). The draft had listed all three checks as later arrivals.
2. **"The one place a path blocks"** is true of the 2026-11-22 workflow record but not of the code today: `requireFastScope` (`src/ops/gates.ts:222-262`) refuses a fast job by path at build completion and at every delivery. The claim is now scoped to jobs that go through review. The same scope applies to the table row "labelled for review, never blocked".
3. **The window is ten calendar dates** (2026-12-08 through 2026-12-17), about 9.5 elapsed days, not nine.
4. **3 of 28 came from two validation scenarios** (A01 and A05), so "runs", not "an early run".
5. **Figure, before panel.** Decision 039 already said "`pr complete` also requires the approval"; what was missing at the two completion doors was the binding of that approval to HEAD. The labels now say "approval not tied to HEAD". The four-door state is the one investigated on 14 Nov (the `ci` stage and `requireDeliverable` both arrived after decision 039 was written), so the panel is dated 14 Nov.

Caveats recorded, not changed in the post:

- "Using agents" and the stated goal of the hardening pass are not in the repository; the record says only "hardening investigation". They are the author's first-hand account.
- The six "review file not found" refusals are consistent with a reviewer replying instead of writing the file, but a wrong path yields the same message.
- Uncovered by `gate.refused`, besides push and PR creation: `orch gh ci` (the ci-completion door), `artifact resync`, merge refusals and exit-4 ownership refusals. Pr-stage completion is covered.
- Ticket 0488's second refusal follows from the first: the refused `artifact add` left the earlier `build.md` registered, so completion saw stale evidence.
- Since 2026-12-16 (`preReviewChecks`) the pre-review pass waits only for a named fast check; the full suite gates the merge.
- A factory session is recognized by `ORCH_JOB` or by being the session that holds the job.
- With no upper bound the count was 81 refusals on 33 of 134 jobs at the time of this pass. Keep the dated window in every mention.

Cross-post: no fact is told two ways across the series. The sibling posts that mention the pre-review pass add that it has since narrowed to a fast check; this post does not.

## Follow-up edits (2026-12-22)

The author's decisions after review, applied to the post. No new expert pass; each rests on a caveat recorded above.

- The pre-review pass now says it has "since narrowed to one fast check", matching the sibling posts (the cross-post note above is superseded on that point).
- The six "review file not found" refusals are described as what the message says (a verdict recorded with no review file where it was expected), not as a reviewer replying instead of writing the file.
- The list of what the count leaves out now names `orch gh ci` alongside push and PR creation.
- Fewer numbers: "on 31 of 124 jobs" became "on a quarter of the jobs" (31 of 124 is exactly 25%), in the prose and in the chart's data caption. The 78 refusals, their breakdown by kind, the dated window, the 24-row split (15 enforced, 9 cooperative), ticket 0488's timeline, the seven reproductions and 3 of 28 are the post's evidence and stay.
