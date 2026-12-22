# Domain brief: Two planes and a state machine

Authority: the orch repository, `main` at `8e49be1` (2026-12-17), read on 2026-12-21. Read-only:
source, tests, docs, decision records. No expert subagent was available, so this investigation
was done directly in the repository. The refusal transcripts below come from the repository's own
built CLI run against an empty throwaway data directory (`ORCH_HOME` pointed at a scratch folder),
so nothing in the real database was touched.

Where a doc and the code disagree, the code is quoted.

## The story

orch is split in two. The control plane is a one-shot TypeScript CLI over one SQLite file: open
the store, do one operation, print, exit. The execution plane is Claude Code: the `/factory` skill,
its subagents, and one Git worktree per job. The execution plane writes specs, code, reviews and
decisions, and it changes state only by calling `orch`. The center of the control plane is one
pure function, `transition(job, action, ctx)` in `src/core/workflow.ts`, which either returns the
new job fields plus the events to append, or throws a `WorkflowError` naming the stage, the status
and the reason. The session never holds the workflow in its head: it asks `orch factory next` what
the step is.

What is worth emphasizing:

- A refusal is an ordinary, specific, exit-code-1 message, and since 2026-12-08 it is also written
  on the job as a `gate.refused` event.
- Stage and status are two columns. Stage is where the job is; status is what is happening there.
- `needs-human` is a stage, not a notification.
- `completed` is not "merged". Merging is a separate checked operation after the state machine.
- There are two ways out of `completed` that `orch job transition` cannot reach, because they are
  not in `ACTIONS`.

## Control plane (verified)

- `CLAUDE.md` of the repository: "The CLI is one-shot: open the store, do one operation, print,
  exit. No daemons, timers, or background work." Three opt-in exceptions, none required for jobs
  to run: `orch ui` (loopback dashboard), the recovery worker (`orch recover`), and the factory
  controller (`orch start`, `orch do`, `orch resume`), "a foreground process that exists only
  while its command runs".
- `docs/overview.md`: "`orch` is the **control plane**: the CLI, the dashboard, the SQLite
  database, the foreground controller, and the gates. It selects work, decides which transition is
  legal, validates artifacts, runs verification, reads GitHub, and merges."
- One SQLite database in the user data directory holds tickets, jobs, job events, artifact rows,
  reviews, verification runs, leases. "Nothing is written into a repository, nothing synchronises,
  and nothing runs in the background unless you start the dashboard or the recovery worker".
- The only runtime dependency is Drizzle over Node's built-in SQLite.
- Every job mutation goes through `mutate` in `src/storage/jobs.ts`: one `immediate` transaction
  that loads the job row, checks the caller's token, runs the decision, updates the row with
  `revision + 1`, and appends the events. The change and its events commit together or not at all.
- `docs/overview.md`, "What is not built": "there is no background scheduler, no daemon, and no
  merge queue."

## Execution plane (verified)

- `docs/overview.md`: "Claude Code is the **execution plane**: the `/factory` skill, its
  subagents, and the isolated worktree they work in. It writes specs, code, reviews, and
  decisions, and changes state only by calling `orch`."
- The skill's opening (`skills/factory/SKILL.md`): "You are the primary session of one factory
  job. You do not write the spec, code, or reviews yourself: you run `orch` to learn the next
  step, launch the named subagent for it, verify the artifact it produced, register it, and
  advance. State lives in `orch` (SQLite, artifacts, Git), so if this session dies, another
  session resumes from `orch factory resume`."
- Its first never-relaxed rule: "Only `orch` decides workflow state."
- Decision 026: "The coordinating Claude session never reasons about workflow state.
  `src/ops/factory.ts` turns the job row, its artifacts (re-verified against disk), its worktree,
  and the role configuration into a plan: the step, the agents with models and target artifacts,
  and the literal `orch` commands to run. The skill prose is therefore short and the behaviour is
  testable without a model."
- The controller (`orch start`) "does not implement a stage. For an agent stage it claims the job
  as `orch-runner`, launches the skill, waits for the process to exit, and reads the job row." It
  launches `claude -p "/factory <job>"`.
- `docs/overview.md`, design principles: "Resumable from persisted state. Jobs recover from the
  database, the artifact directory, and Git; never from a surviving conversation."
- Repository `CLAUDE.md`: "Any rule that matters is enforced in TypeScript first and described in
  prose second." and "Workflow state transitions are enforced in TypeScript, never only in skill
  prose."

The split table from `docs/overview.md` (controlled by orch / controlled by Claude Code):

| orch | Claude Code |
| --- | --- |
| the ticket queue, readiness, and the claim | what the spec says, within the request |
| which stage a job is in and which transition is legal | the code, the commits, and the tests in the worktree |
| whether an artifact is valid and registered against HEAD | the content of every artifact |
| running the verification policy and judging the run's validity | which subagents it launches for the plan's step |
| the job lease and owner token | when its session ends |
| pushing, the draft PR, reading CI, and merging | |

## The state machine (from `src/core/workflow.ts`)

```ts
export const STAGES = [
  'spec', 'build', 'simplify', 'review', 'approve', 'pr', 'ci', 'needs-human', 'completed',
] as const;

export const STATUSES = [
  'pending', 'running', 'blocked', 'interrupted', 'completed', 'failed', 'cancelled',
] as const;

export const ACTIONS = [
  'start', 'complete', 'fail', 'escalate', 'resume', 'rework', 'cancel',
] as const;
```

Module header, verbatim: "Claude requests a transition; this module decides whether it is legal
given the job and its registered results, and returns the new job fields plus the events to
append. It performs no I/O."

Signature: `transition(job: JobState, action: Action, ctx: TransitionContext): TransitionResult`,
where the result is `{ patch: Partial<Job>; events: { type; payload }[] }`. Doc comment: "Pure
decision: throws WorkflowError when the action is illegal in the current state."

The refusal is built in one place:

```ts
const reject: (why: string) => never = (why) => {
  throw new WorkflowError(`Cannot ${action} job in stage=${stage} status=${status}: ${why}`);
};
if (TERMINAL_STATUSES.includes(status) && action !== 'cancel') reject('job is finished');
```

### Legal moves

| action | allowed when | effect |
| --- | --- | --- |
| `start` | status `pending`, `failed` or `interrupted`; not in `needs-human` | status `running` |
| `complete` | status `running` and the stage's required artifact is registered (plus stage rules below) | next stage, status `pending` |
| `fail` | status `running` | status `failed` |
| `escalate` | any stage except `needs-human`, job not finished | stage `needs-human`, status `blocked`, `returnStage` remembers the origin |
| `resume` | stage `needs-human` (to `--to` or the origin), or status `interrupted` / `failed` | status `pending` |
| `rework` | stage `approve`, `pr` or `ci` only | stage `build` (or `spec` for a spec scope gap), status `pending` |
| `cancel` | any job not already finished | status `cancelled` |

Required artifact per stage (`requiredArtifact`): spec `spec.md`; build `build.md`; simplify
`round-N/simplify.md` (after `round-N/simplify-review.md`); review `round-N/consolidated.md`;
approve `decision.md`; pr `pr.md`; ci none (GitHub's verdict instead).

What `complete` checks per stage:

- spec: the latest spec challenge is a PASS for the spec.md registered now.
- build: goes to simplify and opens round N+1.
- simplify: goes to review (or to pr first under `ci` authority).
- review: every always-on reviewer recorded, none pending, all against the same commit. Zero
  blocking findings and no CHANGES goes to approve; otherwise back to build; at the last allowed
  round with blocking findings, to `needs-human`.
- approve: only `DECISION: APPROVE` advances, and not past blocking findings.
- pr: a PR is recorded, an approval is registered, acceptance items are produced for HEAD.
- ci: a CI verdict has been read for the PR head and it is passing. Then stage `completed`,
  status `completed`.

Loops and budgets:

- review to build on CHANGES, bounded by `maxRounds` (default 3; the job row shows `maxRounds: 3`).
- ci to build on a failed check, bounded by `maxCiRepairs` (default 2). When spent: `needs-human`
  with reason "max CI repair cycles reached".
- approve to build or spec on a scope gap (`REWORK-BUILD`, `REWORK-SPEC`), once per job; the
  second goes to `needs-human`.
- A rework that is not review-driven raises `maxRounds` instead of spending it.

Variants (same function):

- Under verification authority `ci` the order is spec, build, simplify, pr, ci, review, approve,
  pr, ci, completed: a pre-review pr/ci pass, then the delivery pass.
- A `fast` job (opt-in, `orch do <ticket> --fast`) is created in build and goes build, pr, ci,
  completed.

Out of `completed`: `reopenForBase` (back to pr when the base moved before the merge) and
`reopenForRejection` (back to build when a person rejects an acceptance item). The first's doc
comment: "The one way out of `completed`; not an `ACTIONS` entry, so `orch job transition` cannot
reach it". (The comment predates the second; there are two today.)

A merge is not a stage (`docs/overview.md`): "A job is `completed` when its PR is ready and its
required checks pass on GitHub; merging happens after that and is recorded on the completed job."

### Who may trigger what

- Every mutation needs the job's owner token. `orch job claim` takes the job atomically and
  returns a token with a 30 minute lease that only the holder's successful mutations renew. A
  takeover rotates the token and the old owner's commands fail with exit 4. Enforced
  (`assertOwner`, `authorize`).
- The session of a job (the `/factory` skill, holding the token) calls start, complete, fail,
  escalate, rework, cancel through `orch job transition`.
- The controller reads GitHub's verdict in `ci` itself, with the same operation `orch gh ci` uses,
  and hands a completed job to the merge operation.
- A person acts through the dashboard or the CLI. Dashboard actions "claim the job as session
  `dashboard`, run the same `transition` calls the CLI would ... and release the job" (decision
  033).
- Events carry a `source`: `'dashboard' | 'cli' | 'controller' | 'recovery'`. The code's own
  caveat: "Evidence only: `cli` means "through the CLI", which a `/factory` session uses too, so
  it never proves a person acted."

Caveat (Jon's ruling, 2026-12-21: the post leaves this out. It describes `needs-human` as where
a job waits for a person, links to /enforced-versus-cooperative/ for which guarantees are
enforced, and does not claim the opposite): leaving `needs-human` is the ordinary `resume` action. The code does not
check that a person issued it. What holds the stage is that no automatic transition leaves it,
the skill's instruction for that step is "release the job ... report ... stop", and the controller
passes the ticket over. So "a session does not resume its own escalation" is cooperative, not
enforced. Things reserved for a person that code does enforce: `orch job accept` and `reject`
are "refused (exit 4) inside a factory session ($ORCH_JOB set) and for the session that holds the
job"; a merge needs the repository opted in or a dashboard click; a PR that changes
`.github/workflows/` merges only by a human click.

Exit codes (`src/core/errors.ts`): 1 illegal transition or failed validation, 2 usage, 3 not
found, 4 ownership.

## What a refused transition looks like (ran)

Reproduction, in an empty data directory and an empty Git repository:

```
ORCH_HOME=<scratch> orch --json job create --title demo --description "demo job"
orch job claim <id> --session demo
orch job transition <id> complete --token <t>
orch job transition <id> start --token <t>
orch job transition <id> complete --token <t>
orch job transition <id> start --token <t>
orch job transition <id> complete --token wrong-token
orch job transition <id> escalate --token <t> --reason "..." --cause product-decision
orch job transition <id> start --token <t>
orch job transition <id> escalate --token <t> --reason again
orch job events <id>
```

Output, verbatim:

```
WorkflowError: Cannot complete job in stage=spec status=pending: stage is not running      (exit 1)
WorkflowError: Cannot complete job in stage=spec status=running: missing required artifact spec.md      (exit 1)
WorkflowError: Cannot start job in stage=spec status=running: stage is not startable      (exit 1)
OwnershipError: Stale or invalid token: job is now owned by session demo.      (exit 4)
WorkflowError: Cannot start job in stage=needs-human status=blocked: resume with --to <stage> first      (exit 1)
WorkflowError: Cannot escalate job in stage=needs-human status=blocked: already escalated      (exit 1)
```

The refused `complete` as the job's event log keeps it:

```
id         6
type       gate.refused
payload:
  command  transition complete
  stage    spec
  message  Cannot complete job in stage=spec status=running: missing required artifact spec.md
actor      demo
```

The escalation event:

```
type       job.blocked
payload:
  from     spec
  reason   which of two designs do you want?
  choices:
    kind   resume
    to     spec
    label  Send back to spec

    kind   cancel
    label  Cancel
  cause    product-decision
```

The plan a session reads (`orch factory status <id>`, same content as `orch factory next`):

```
Job:     job-d9d28de9
Stage:   spec
Status:  running

Next:    Create the worktree
Reason:  The job has no usable worktree yet.

Commands:
  1. orch worktree create job-d9d28de9 --token <token>
  2. orch factory next job-d9d28de9
```

Only `transition complete`, `artifact add` and `review record` refusals are recorded as
`gate.refused` (`recordingRefusal` in `src/ops/gates.ts`); a refused `start` is printed, not
recorded. The event is "Evidence only: nothing decides from it".

## Why state lives in code

- Testable without a model: `tests/workflow.test.ts` drives `transition` directly. Its
  `describe('transition: illegal moves')` block includes "rejects completing a stage that is not
  running", "rejects duplicate start (already running)", "rejects completing without the required
  artifact", "rejects everything on a finished job", "approve completes only on DECISION:
  APPROVE", "cannot start needs-human directly".
- Resumable: a new session continues from the row and the registered artifacts.
- One rule for every caller: the dashboard, the controller and a hand-started session all go
  through the same function.
- The docs table of enforced and cooperative guarantees lists "Only a legal stage transition
  happens" as enforced, sourced to `transition` and `tests/workflow.test.ts`.

## Corrections and caveats for the writer

- STAGES has nine values: eight on the path plus `needs-human`. Say "eight stages and a ninth for
  a person", not "nine stages".
- Do not say a job in `needs-human` cannot be resumed by an agent: the code does not prevent it.
  Per Jon's ruling the post does not say that it can be, either.
- Do not say orch has no long-running process at all: the controller runs in the foreground for
  as long as its command runs, and the dashboard and recovery worker are opt-in.
- `completed` means PR ready and required checks passing, not merged.
- Under orch's own repository policy (`ci` authority) the order has a pre-review pr/ci pass; the
  canonical order in the docs is the `local` default.
- Counts of tests and decision records grow; state the mechanism, not the tally.

## Validation pass (2026-12-21, on the finished draft)

An expert subagent read the draft and both diagrams against the code, read-only, at the same
commit (`8e49be1`; `origin/main` was six commits ahead, none touching anything the post cites).
Every verbatim quote, both code excerpts, the budgets, the per-stage artifacts, the two variants,
the exit codes, the refusal messages, the ownership error and the `needs-human` sentence were
confirmed. Corrected in the post:

- `resume` goes back to the origin or a named stage only from `needs-human`. For `interrupted` or
  `failed` the job stays in its stage and only the status becomes `pending`. `--to` is optional
  and defaults to the origin (table row, diagram label and figure summary reworded).
- The lease is columns on the job row, not rows of its own ("all live in that one file").
- "Nothing is written into the repository" is about orch's state: a job still creates a branch and
  worktree metadata in the repository's `.git` and pushes a branch ("None of it is written").
- Not every write to a job goes through `mutate`: the claim issues the token, and a few metadata
  writes skip the owner check by design. True of every workflow move ("Every move a job makes").
- A refused `complete` leaves stage and status alone but is itself recorded through `mutate`, so
  the row's revision and lease do change ("the job doesn't move", not "the row doesn't change").
- The plan block is from a started job (`Status: running`), not a just-created one (`pending`),
  and the printer also emits `Title:`, `Repo:`, `PR:` and a trailing `Details:` line (the post
  now says the job has started and the output is trimmed).
- Only `job.resumed`, `job.cancelled` and `policy.authorized` events carry a `source` ("Some
  events").
- The controller does no agent stage's work but does drive `ci` itself (reworded so the two
  statements agree); the session also issues `rework` (added to the list).
- The 30 minute lease and the two CI repairs are defaults, like the three review rounds (hedged).

Nuances left out of the post on purpose, for future edits:

- `complete` is not always "next stage, pending": `ci` goes to `completed`/`completed`, and
  `review` can go to `build` or `needs-human`. At the last round, CHANGES with zero blocking
  findings goes on to `approve`.
- Simplify needs `round-N/simplify-review.md` before `round-N/simplify.md`; review needs every
  always-on reviewer recorded on one head; pr needs an approval and acceptance items.
- From `approve`, `rework` is refused unless `decision.md` says `REWORK-BUILD` or `REWORK-SPEC`;
  only `REWORK-SPEC` goes to `spec`. A moved-base rework is legal from `approve`, `pr` and `ci`
  and does not spend a CI repair. A rework or a human resume raises `maxRounds`, so "three
  rounds" counts review-driven rounds.
- A refused `artifact add`, `review record` or `transition complete` renews the lease too, through
  the `gate.refused` write.
- `completed` can also be reached when a person merged before the checks finished, or accepted
  delivery of a PR with no checks.
- The dashboard claims under a one minute lease.

## Proposed visuals

1. Two planes (conceptual, two-panel): left, the execution plane (a Claude Code session, its
   subagents, a worktree); right, the control plane (the CLI, the SQLite file, the gates). One
   crossing between them: an `orch` command going right, and either an exit 0 with the new state
   or an exit 1 refusal coming back. Nothing else crosses.
2. The job state machine as a rail line: stations spec, build, simplify, review, approve, pr, ci,
   completed in order; return tracks review to build (changes), ci/pr/approve to build (rework);
   a siding `needs-human` reached by escalate from any station and left by resume to a named
   station; after `completed`, the merge shown outside the line. No data table (schematic).
