# Domain brief: email as the channel between autonomous agents and their supervisor

Source repo: `F:\github\video-knowledge` (read-only). All paths below are relative to it. Records snapshot: 2026-11-04, about 15:45 UTC. HEAD at reading: `d4dd886`. Code was preferred over docs; disagreements are in section 11. Evidence labels: **[code]** read in source, **[test]** pinned by a test, **[live]** seen in real records, **[inference]** my reading of the records, **[unverified]** could not be established.

Redaction: no email address, personal name, Message-ID or secret appears here. "The approver" is the one person. The app's public name appears only in subject lines (`[CoR ...]`). Request ids quoted (`rq-4257256a18e5`) are decided and dead; replace them if you prefer. **Before publishing:** the tariffs reply text in 4.4 is a real person's private words, quoted with spelling errors kept. It is their call whether it runs verbatim.

---

## 1. The story

### The one idea to remember

**A mailbox is a durable, asynchronous, human-operated message queue that the person already watches, and an agent can use it for two things which must never share semantics: asking for words and asking for authority.** Words go to the agent to reason about. Authority goes through a narrow grammar, against a request bound to the exact artifact, into a verb that a program checks. The same transport and the same records carry both.

```
The module's own framing (src/modules/mail/README.md:3):
"Two kinds of interaction ride the same records without sharing semantics"
```

### Why email rather than a local prompt, Slack or a dashboard

The repo states no comparison to Slack anywhere that I found; the rationale below is **[inference]** from what the mechanisms exploit. Only the local-prompt contrast is explicit in the repo.

| Property the design relies on | Where it shows | Local prompt | Dashboard |
|---|---|---|---|
| Works when no one is at the keyboard, and when no session is alive | a question outlives its waiter (`core/ask.ts:1-5`) | no: blocks or absent under `claude -p` (plan Revision 11) | no push |
| Durable on someone else's server: the reply waits for you | real OK sat from 07:48 to 15:25 UTC, then was read (section 4.2) | dies with the session | only if you look |
| Threading is built in: `In-Reply-To`/`References` give correlation for free | `core/thread.ts:51-82` | n/a | custom |
| The reply is plain text a person can type on a phone | grammar is one line, `OK` | n/a | needs a UI and a login |
| Needs no inbound network, webhook, daemon or server | polls IMAP, two env-configured ports, three npm packages | n/a | hosts a server |
| The reader can see a complete audit: every mail on both sides | `.automation/mail/`, original `.eml` kept | scrollback | custom |

### What is surprising

1. **The hard part is not sending mail; it is deciding what a reply is allowed to mean.** 1,302 lines of core do transport and state. The authority rules live outside it, and the core is forbidden by test from knowing they exist.
2. **"Go ahead" is not an approval, on purpose.** `CLAUDE.md:53`; `docs/OPERATIONS.md:151`: "A conversational 'go ahead' is not an approval." The live smoke test replied `ok` to a question: recorded as words, nothing acted (section 4.1).
3. **An "OK, but hold off" must publish nothing.** The grammar refuses to interpret. `OK` must stand alone; a closed stoplist over later lines turns it into one clarification (`replies.ts:162-165`, `:192-203`).
4. **A timeout stops the waiter, never the question.** Lifecycle is derived from durable fields, so a dead agent loses nothing.
5. **Nothing resumes an ended session's work.** A deliberate gap, not a missing feature (section 2.8).
6. **The filesystem lock's obvious primitive was wrong by measurement**: the design called for atomic rename of a token file; a race experiment showed multiple winners in 95 to 100 of 100 rounds (section 5.3).
7. **The person will use the channel for things the grammar has no slot for.** The first real replies were free-form instructions typed into `CHANGES:`, wrapped by the mail client into fragments (section 4.4). That real pressure sits right before `ask` was built **[inference for causation]**.

---

## 2. Capabilities and mechanisms

### 2.1 `ask`: a free-form question, blocking in the background

Verb: `npm run mail -- ask "<subject>" (--text ... | --text-file ...) [--about <ref>] [--reply-to <qn-id>] [--timeout <min>=60] [--poll <sec>=60] [--json]` (`src/modules/mail/cli.ts:2-9`).

- **A question is an outbox entry with an expected reply**, not a new store (`core/ask.ts:1`; plan Revision 1 dropped `questions.json`).
- **Blocks; the caller backgrounds it.** "A session runs it in the background (the Bash tool's `run_in_background`), goes on with what does not depend on the answer, and is woken when the command exits. It never polls from the session; the polling is inside the verb." (`docs/OPERATIONS.md:145-147`.) No model tokens are spent while waiting **[inference]**.
- **Id:** `qn-<12 hex>`, random, placed in the subject: `${prefix}${input.subject} ${id}` (`core/ask.ts:86-88`).
- **Recipient is not choosable:** `ask takes no --to: the recipient is always the approver` (`cli.ts:82`; test `ask-cli.test.ts:199`). An agent cannot mail anyone else. `recordOutgoing` also refuses addresses outside `recipients` (`core/outbox.ts:145`).
- **Exits:** answer prints `ANSWER <id> <n> <date>` + each reply's own words + the ack line, exit 0. `NO ANSWER <id> after <n> minutes; it stays open: npm run mail -- ask --resume <id>`, exit 1. `SEND FAILED`, exit 1. `--timeout 0` sends and returns, exit 0. A refusal exits 2 and writes nothing (`cli.ts:21-23`, `:112-126`).
- **Bad arguments refused before sending:** `--poll 0` once meant a near-tight IMAP login loop (commit `d31fc53`).
- **Mailbox outage does not end the wait:** `onFetchError` reports once per distinct message and continues (`core/ask.ts:139-145`).
- **Durable state first:** the loop reads the entry before touching the network, so a stored answer needs no mail server (`core/ask.ts:129-131`; `ask --resume` returns with no transport configured: `cli.ts:98-100`, test `ask-cli.test.ts:233`).

`--resume`: re-registers a waiter, sends first if it never went, waits; if already answered returns immediately and keeps the original waiter so it still reads `late` (`core/ask.ts:115-120`).

`--about <ref>`: free-text work item, inherited by follow-ups (`:89`). It is how a later session finds a question: `questions --about <topic>/<story-id>` (`.claude/skills/produce/SKILL.md:37`).

`--reply-to <qn-id>` (follow-up): sets `inReplyTo` and `references`, **reuses the parent's subject** with `Re:`, because mail clients also thread by subject (`core/ask.ts:88`, `:95-98`). Consequence: an id-only reply on a question with follow-ups is **ambiguous** and matches nothing (`core/thread.ts:71-73`).

`questions [--about] [--status ...] [--unseen] [--fetch] [--json]`, `questions --ack <id>`. Receipt and acknowledgment are separate: "an answer stays unseen until a consumer runs `questions --ack <qn-id>`, so an agent that dies holding one loses nothing" (`docs/OPERATIONS.md:160`). `ask` never acks; it prints the command (`cli.ts:75`). Only an acked answered question can archive (`core/received.ts:141-144`). A forgotten ack leaves it listed: "the safe direction" (progress.md, Task 5).

Status is **derived, never stored** (`core/ask.ts:32-46`):

| status | condition | means |
|---|---|---|
| `unsent` | no `sentAt`, attempts left or a live claim | recorded, not delivered |
| `failed` | no `sentAt`, attempts >= 3, no live sender | three failed sends |
| `awaiting` | sent, `waiter` pid alive and before `until` | a live process waits |
| `unattended` | sent, otherwise | timed out or session ended; a reply is still recorded |
| `answered` | `answers[0]` exists | plus flags `late` (recorded after `waiter.until`) and `seen` (`acknowledgedAt` set) |

Several replies: appended in order, never overwritten, never given to another question (`docs/OPERATIONS.md:148`; `received.test.ts:115`). `ask` returns all of them in the entry; the first decides "answered".

### 2.2 The channel rule (policy, not mechanism)

`docs/OPERATIONS.md:179-184`, `CLAUDE.md:53`, plan Revision 11 ("Channel policy is documentation... No code"):

- Interactive session: ask in the session.
- Autonomous session (`claude -p`, SDK, routine) and orchestration: `mail ask`.
- "The harness tells a session which it is, and nothing detects whether you are at the keyboard."
- An explicit instruction ("use email from now on", "I'm leaving") switches the current session for the rest of it; "nothing persists past that session."
- "One channel per question, never both, and no fallback from an unanswered local question to mail."
- Why no fallback **[inference]**: two open copies of a question create two answers and a race.
- Content roles under the runner have **no shell** (`src/orchestration/run/roles.ts:23`, `:39`), so they cannot call `ask`: "they ask through a halt and its mail." A writer that needs a passage sets `generation.needsEvidence` and stops (`CLAUDE.md`, Production rule). Some non-content roles get narrow Bash rules (`roles.ts:84`, `:102`), none for mail.

The core takes no position: "Channel choice is the caller's" (`src/modules/mail/README.md:11`).

### 2.3 Halts, digest, proposal batches, request mails

Mail kinds: `halt, digest, draft-request, release-request, batch, correction-request, reply, launch, test, question` (`src/modules/mail/cor.ts:27-38`). The core sees only `kind: string` plus opaque `meta`.

- **Halt:** a structured stop with `kind`, `stage`, `why`, `unblock {kind, text}`, `board` (e.g. real `run/halt.json`, section 4.3). Mailed once per key `sha(topic, story, kind, why)` (`notify.ts:84-85`). Keys for gone halts are forgotten, so "a recurrence is emailed again" (`notify.ts:132`, `:169`). **Retryable halts are not mailed** because they resume by backoff; when retries are spent, a `retries-spent` halt is (`notify.ts:152`, `resume.ts:58-70`). Bodies pass `redact` against all secret-family env values (`notify.ts:87-92`, `:102`). The key is written even if the send threw, since the outbox entry will retry with the same id: "a second copy with a new id is never made" (`notify.ts:162-166`).
- **Digest:** weekly, once per configured slot (Monday 08:00 here). Sections: live this week, in production, blocked with unblock, awaiting you, proposals, parked, Studio steps, draft-review shadow, **Questions**, mail that could not be sent, queue, spend (`digest.ts:62-129`). It is the safety net for unseen answers and unsent mail.
- **Proposal batch:** `[CoR topics] <n> proposals for your review (pb-...)` (`requests.ts:506`). Reply lines `APPROVE <slug>`, `REJECT <slug>: <why>`, `APPROVE ALL`, `REJECT ALL: <why>`. A slug outside the batch is reported back, never applied (`inbox.ts:310-376`). **Never sent live.**
- **Draft request:** `[CoR draft] <title>` with a private link, checklist, flagged findings at their timestamps (`requests.ts:89-133`). One per draft build. Reply `OK` or `CHANGES:`.
- **Release request:** `[CoR release] <title> (rq-...)` shows the whole publication: outputs in order, descriptions, chapters, article, links, CTAs, X post, checklist, expiry (`requests.ts:141-232`). Attaches the thumbnail.
- **Correction request:** `[CoR correction] <topic> / <story> (ar-...)` (`requests.ts:577`). "Automation never releases a correction." **Never sent live.**
- **Launch:** `[CoR live] <title>` plus manual Studio steps and the CLI line recording each (`requests.ts:443-454`). **Never sent live** as of the snapshot.

Every mail begins with its reply guide (`notify.ts:37-54`), added in `f98227a`:

```
ACTION NEEDED. Reply OK on its own (publish now), OK at <day time> (schedule, your time) or CHANGES: and one note per line; PAID OK on its own line approves the paid links. Any other first line is asked about, not applied.

NO REPLY NEEDED. A status notice: replies to it are not read. If it asks for a decision, answer the draft or release mail it refers to.
```
A question has no guide: "the question is the whole mail: any words above the quote answer it" (`notify.ts:50`).

### 2.4 The reply grammar

`src/orchestration/run/replies.ts`. Input: only the person's own text above the quote (`ownText`). **First non-empty line decides** (case-insensitive). `parseReply` takes a `kind`.

| Reply first line | Result | Line |
|---|---|---|
| `OK`, `ok.`, `OK!` | `verdict: ok` unless a later own line hits the stoplist | `:192-203` |
| `OK at <when>` | `verdict: schedule`. `<when>`: `Thursday 15:00`, `tomorrow 3pm`, `in 2 hours`, `2026-11-10 09:30`, `noon`, in the configured timezone | `:204`, `:210-222`, `:90-131` |
| `OK, but...`, `OK if`, `OK?` (any other `ok\b`) | problem: "is not a plain OK, so nothing was published" | `:205-209` |
| `CHANGES:` or `CHANGES` plus notes | `verdict: changes`; inline text and each later non-empty line is **one note** | `:223-229` |
| A note like `[2:31 sc20 s31] tighten this` | placed note: seconds, scene, sentence; list bullets stripped | `:139-154` |
| `PAID OK` or `PAID OK 1, 3` on any line | approves paid links; extra to the verdict | `:233-244` |
| `NOTES: 1 agree, 2 disagree` | shadow-review marks | `:245-256` |
| `APPROVE <slug>` etc. (kind `topics`) | topic decisions; unreadable approve/reject lines reported as `unknown` | `:257-287` |
| Anything else | problem + hint | `:230` |

Stoplist: `hold|wait|don't|do not|not yet|stop|cancel|never ?mind|unless|instead|actually|until|but|on second thought|no longer` (`:164-165`). "A stoplist: any hit is a clarification (one mail back), never a publication." Comment: "conservative, not a reading of what the words mean" (`:190-191`).

Schedule closer than `approvals.scheduleLeadMinutes` (30 here) is refused with the earliest accepted time (`:213-220`). Draft and correction replies reject `schedule` (`inbox.ts:256`, `:388`). Fixture topics refuse scheduling, since `publishAt` would make it public (`decide.ts:66-67`).

**Unparseable reply:** one clarification in the thread, naming the grammar, and "The request stays open." The message is recorded handled as `clarified` (`inbox.ts:200-207`). The reply to the clarification resolves back to the request via `originOf` (`inbox.ts:70-84`; test `inbox.test.ts:135`).

Bottom-posted replies: `ownText` returns nothing for them. For a **question** the answer falls back to the whole body (`core/received.ts:107`; progress Task 4), so the agent gets quoted text to reason over. For a **formal** request, empty own text means first line empty, so clarification.

`ownText` stops at: a `>` line, `-----Original Message-----`, forwarded rule, `_____` rule, `On ... wrote:` (one or two lines), an Outlook `From:` block, `-- ` signature; drops `Sent from my ...` (`core/thread.ts:11-29`). Fixtures: multipart, html-only base64, a real reply with addresses replaced (`tests/fixtures/mail/`).

### 2.5 Correlation: which sent mail does this reply answer

Once, **at record time**, conservatively (`core/thread.ts:51-82`, called from `core/received.ts:79`). A later question can never claim an earlier mail (`received.test.ts:96`).

1. Sender must be the person: `address(m.from) === address(person)`, else `not-from-person`. A stranger is recorded but answers nothing, whatever it names (`received.test.ts:88`).
2. `In-Reply-To` equals a recorded Message-ID (any kind of entry).
3. A question id in the **subject**. If that question has follow-ups, the follow-ups join the candidates, so it becomes ambiguous.
4. A question id in the person's **own text** (never the quote; `correlate.test.ts:50`).
5. `References`: the latest-created recorded hit.
6. Otherwise `no-thread`.

More than one distinct candidate in a deciding tier: `ambiguous:<labels>`, matches nothing, listed by `unmatched` (`core/received.ts:177-182`) and shown as "`<n>` replies from the person matched no question". "Cost if wrong: a reply silently answering the wrong question" (progress.md pre-flight). Lookups span the archive; a late reply to an archived question gets `why: 'archived-thread'` and is listed.

Duplicates: every message has key Message-ID or `sha(from, date, subject, text)` (`received.ts:47`). Already-recorded or archived key: skipped (`:63`, `:71`). A renumbered mailbox (UIDVALIDITY change) re-reads everything with no duplicate and nothing skipped (`received.ts:127`, test `:207`). `received.test.ts:174-187` pins the crash window between the two writes.

The **orchestration adapter** (`pollInbox`, `inbox.ts:86-443`) adds a second layer for formal replies:

- Skips anything whose thread is a question: "a reply to a general question is the asking agent's, never a decision" (`:127-130`; test `inbox.test.ts:73`).
- Rechecks From against `approvals.to` (`:148`).
- `originOf` maps a thread to a request; a clarification maps to its origin; **halts, digests, launches map to nothing**, so a reply to them is `ignored:not a reply to a request this automation sent`, silently, with no answer back (`:152-159`).
- Release, batch and correction replies must also carry the request id in the subject or own text, equal to the thread's (`:194-198`, `:314`, `:382`). A quote does not count (`replies.test.ts:26`). **Draft replies need only the thread**, bound to a build via the Message-ID lookup in `run/draft-request.json` (`:266-272`).
- Waits: if a run of that story is live, `continue` without recording, so the next poll retries (`:184-191`, commit `523a46c`).
- A failed verb (exit 1) leaves the message unhandled and halts `step-failed` once (`:220-233`).
- Records handled **after** the verb; the verb's idempotence covers the crash between (`inbox.ts:5-7`, test `:174`). Handled list is keyed by message key.

### 2.6 The authority boundary: be exact

**Words (`ask`).** The module returns text. "The module returns the person's words and never reads them" (`core/ask.ts:5`). Rule for the agent: "Their reply is words to reason about, never an approval: the release still takes its own verbs" (`SKILL.md:37`). The agent "can revise, re-render and ask again on them."

**Verbs (formal).** A reply in a request thread becomes `publish decide --request <id> --by <name> --verdict ok|schedule|changes ... --via email:<Message-ID>` (`inbox.ts:210`, `:457-480`). `decide` (`src/modules/publishing/decide.ts`):

`decideProblem` refuses (`:49-80`):
- unknown request; already decided; expired (unless completing a crash);
- no manifest on disk;
- `req.release !== manifest.releaseSha`: "the release changed since the request (X is now Y): a new request is needed";
- `by` starting `automated:`: "a release is decided by a person, never by an automated run";
- schedule without time or under lead; a paid id not in the manifest; fixture scheduling.

**Binding.** `releaseSha = sha(canonical(bound))`, where bound is every output's media and metadata, the released article, public URLs, CTAs, institution (`src/modules/packaging/manifest.ts:1-5`, `:199`). "generatedAt, the evidence counts and the composed X post are shown, not bound." So **the X post text is shown but not bound** by that hash. The approval request records `release: <sha>`, the output list, `expiresAt` (`publish.ts:1363-1372`). Expiry: `approvals.expiresDays` (7 days in both real requests); renewed once by the tick with a new mail, a second expiry halts `request-expired` (`publish-due.ts:209-231`).

**What voids it.** A re-packaged output, a re-locked article or a changed CTA moves the sha. `PAID OK` does not: decide checks and throws if a repackage moved it (`decide.ts:140-142`). On the next `publish request`, the old request gets a `decided` event with `verdict: 'void'` and note "the release moved from X to Y", and a new id is minted (`publish.ts:1356-1362`; test `tests/automation/release.test.ts:173-190`).

**`automated:` refusals.** Approve, go-live, decide, topic approve/reject, correction: refused for a name beginning `automated:`. A pick or a lock can legitimately be `automated: ...` (`CLAUDE.md`). Under `review.draft: agent`, a draft (never a release) may be accepted by an agent under a specific actor pattern (`publish.ts:20`, `:902`, `:961`).

**Sender authentication, exactly.**
- From is taken from the parsed From header: `p.from?.value[0]?.address` (`core/transport.ts:88`). Compared lower-cased to the configured address (`core/thread.ts:32`, `:56`; `inbox.ts:148`). That is the whole sender check.
- **`Authentication-Results`, DKIM, SPF, DMARC are not read anywhere in `src/` or `docs/`** (grep found none). The real mail carries them, as the saved fixture shows, and the code ignores them. The core's README says it plainly: "The sender must be `to` (a weak check: a From header is not authentication)" (`core/README.md:41`).
- Any filtering of spoofed mail therefore comes only from the mailbox provider **[inference; provider behaviour unverified]**.

**What `APPROVAL_SECRET` actually does.** `requestId(prefix, secret, subject, at)` = `prefix-` + first 12 hex of `HMAC-SHA256(secret, "<subject>:<at>")`, where subject is the release sha, fingerprint or slug list (`src/shared/request.ts:8-12`; `publish.ts:1368`; `article/request.ts:44`; `topic-discovery/decisions.ts:119`). Comment: "unguessable without APPROVAL_SECRET."

- **It is never recomputed or verified on receipt.** `grep requestId` shows only generation. A reply's id is compared to the thread's recorded id (`inbox.ts:195`) and looked up in the ledger (`decide.ts`/`requestOf`).
- It does not sign the mail, the reply or the manifest. The word "signed" in `CLAUDE.md`, `README.md:3` ("signed manifests") and `docs/system-model/*` overstates it. Practically it is a **48-bit unguessable capability id**.

**Who can forge a release approval by mail?** Requirements: (a) get a message with the approver's From delivered to the automation's INBOX; (b) know the request mail's outbound Message-ID (random UUID) for `In-Reply-To` or `References`; (c) know the `rq-` id. (b) and (c) exist only in the request mail and local records.

| Attacker | Can they? |
|---|---|
| Blind spoofer: forged From, no copy of the mail | No: no thread, or no id **[code]** |
| Someone who saw the request mail (a forward, compromised approver mailbox, compromised automation mailbox) and can land forged From | **Yes.** Headers and id are in that copy; the code cannot distinguish them |
| Holder of the approver's mailbox | Yes: it is the approver, as far as anything here knows |
| Local process with shell and the publishing env | `publish decide --by "<a person's name>" --via ...` needs no mail at all; `--by` is a self-declared string (`publishing/cli.ts`: `by: flag('--by')`). The `automated:` refusal stops an honest automated caller, not a lying one |

For a **draft reply**: thread only (no id), so (c) is not needed, and an OK merely advances to the release build. For a **question**: the `qn-` id in a subject plus forged From is enough for the words to arrive. They are only words, but the agent will reason over them: **a spoofed answer is an untrusted-input path into an agent** **[inference]**. Nothing in the repo discusses prompt injection through a mail reply **[unverified that nothing does, beyond my search of the mail surfaces]**.

The containment limit stated by the repo: "protection, not isolation... it does not prevent agent-written code from executing with the user's privileges" (`CLAUDE.md:54`). Secrets are per-verb: `mail` child gets `MAIL_*` only; `publish` gets YouTube and approval (`steps.ts:96-103`); `decide` children get none (`decide.ts:84-89`).

**What email contributes to the protected chain:** thread + id + a request bound to a hash + one-shot ledger key + expiry + a person's name on the event + `via` audit. **What it does not:** cryptographic sender proof.

Effect keying: "a decision is keyed by its request, never by a copy" (`CLAUDE.md:52`). Second reply on a decided request: same verdict is silently a copy; different is answered "was already decided ... not applied" (`inbox.ts:235-245`; test `:256`).

`decide` steps are idempotent, `decided` written last, so a crash mid-way completes on the next poll, even past expiry if the first step already happened (`decide.ts:115-127`; `:99-100`). Order: paid links + repackage, one `approved` per output (`via.checklist: 'asserted-by-email'`), push metadata if behind, sync (a go-live that died after YouTube's update is found public here), go-live main, `decided`. Shorts follow via the tick, one per tick, under that person's decision: `tick:<request>` (`publish-due.ts:144-205`).

### 2.7 Delivery guarantees

| Guarantee | Mechanism | Evidence |
|---|---|---|
| **Recorded before sent** | `recordOutgoing` writes entry with the Message-ID it will carry, `sentAt: null`, then attempts | `core/outbox.ts:139-160` |
| **At least once, not exactly once** | crash after SMTP accept, before record: retry with the same Message-ID, a duplicate copy is possible. "Key any effect by what the mail is about, never by the copy." | `core/README.md:38`; `outbox.ts:1-5`; `ask-cli.test.ts:104` |
| **Stable Message-ID** | caller generates `<uuid@domain>` (`transport.ts:13`), passed to nodemailer, reused on every attempt | `outbox.ts:146`, `:197` |
| **One live sender per entry** | claim `{pid, token, at}` taken under the mutex; void once pid dead. `attemptSend` answers `sent|claimed|already-sent|exhausted` | `outbox.ts:165-209`; `ask-cli.test.ts:252` |
| **Retries bounded** | 3 attempts, resend after 10 quiet minutes, then listed in the digest | `outbox.ts:15-16`, `:252-266` |
| **Resend re-renders**, except questions (which store their body) | `defaultRender` returns null when the release moved, so a stale request is never resent; the attempt is burned by `skipAttempt` | `tick.ts:87-117`; `notify.ts:68-71` |
| **Mutex with no network inside** | every mutation inside `withMutex`, synchronous by type; network outside | `mutex.ts:42-44`; `outbox.ts:114-120`, `:162-164`; `received.ts:122-129` |
| **One IMAP reader** | `fetchInto` is the only reader; one cursor with UIDVALIDITY as a string | `received.ts:1-5`, `:123-129` |
| **Received store** | `received.json` + `received/<sha12>.eml`. Consumers (ask, inbox) read the store and keep their own notion of handled. `ask.test`: "no reply is lost to whichever fetched first" | `ask-cli.test.ts:148` |
| **Crash-safe answer recording** | outbox written before received.json; a crash means a refetch; answers keyed by message so no double (`bb87efe`) | `received.ts:98-101`, test `:174` |
| **Retention** | Each fetch archives, after 90 days, completed records only: question answered **and** acked; other mail sent or out of attempts. Unanswered stays live at any age. Host hook `keepReceived` keeps an unprocessed formal reply. Archive written first: a crash leaves a record in both, never neither | `received.ts:136-168`, `cor.ts:50-55`. `.eml` is never pruned |
| **Migration** | `init` idempotent, crash-safe; legacy `lastUid` seeds cursor so upgrading doesn't re-read | `outbox.ts:83-102` |

**The lock:** `.lock/held/` exists only via rename of a directory the acquirer prepared with its own marker `owner.<pid>.<uuid>`. Release: unlink marker, rmdir. Recovery: unlink a dead pid's marker, rmdir if empty. **Never by age**: "a live owner keeps its lock however long it stalls; waiters time out and say who holds it." 10 s timeout, error names pid. The holder asserts its marker is alone inside the critical section. Pid reuse strands it until a person deletes `held/` (`mutex.ts:1-14`, `:92-96`).

The tick also has its own lock (`tick.ts:149`), and per-story run locks exist.

### 2.8 "Nothing resumes a session's work by itself"

`core/README.md:75`, `docs/OPERATIONS.md:155-160`, `CLAUDE.md:53`.

- **Live continuation:** the agent that asked is running; `ask` exits with the answer; it carries on.
- **Durable recovery:** that agent has ended; "the answer is still recorded by the next fetch (the tick, or anyone)", "but nothing resumes the original work by itself: no automation acts on an unseen answer." It surfaces in the digest, the live page's owner list, and `questions --unseen --fetch`. A later session starts with `questions --about <work>`, acts, acks (`SKILL.md:37`).

Trade-off, stated as the decision shows it (plan Revision 15): "The runner has no mechanism for a session's question (`resume.ts` resumes halted runs; a question is not a run step)... Limitation documented: no automation acts on an unseen answer; no daemon."

- Gains **[inference]**: no daemon, no injected session state, no stale context resumed against a moved tree, no code path from an inbound mail to agent execution, so a forged question reply cannot start work.
- Costs: an unattended session's answer can sit until someone starts another session.

**Formal replies differ, and the distinction matters:** they do move work without a session. `moved()` queues the story in `schedule.json` (`inbox.ts:179-183`, `:250`), and `dueResumes` notices a board change (`resume.ts:80-82`); a `work` instance resumes the run. So: *authority resumes work via the run's state machine; words do not.*

### 2.9 Who does what, when

**Tick** (control plane, `tick.ts:1-4`; every `tickMinutes` = 15, a person's scheduler calls it). One lock-guarded idempotent pass, never runs a story. Order: preflight (fail: mail a preflight halt, stop) -> flush outbox -> inbox (fetch, apply) -> due publications (schedule sync, Shorts, renewal) -> deploy probes -> due resumes -> stuck detection/kill -> mail new halts -> digest -> lastTick. A publication step that throws is reported and the pass goes on (`:220-226`). A failed preflight does not prune halt keys, so "the stories' halts are not resolved, just unseen" (`:192`).

**Work** (work plane, `work.ts:1-4`). One process, one long job, to its end or halt, then exits. Pick order: launch, due resume, release loop, production pick, topic run, discovery, scan. The **release request and draft request mails are sent here**, by the release loop (`release.ts:430-448`, `:503-508`), with a renewal from the tick. Concurrency: `runs.maxConcurrentStoryRuns` counted as alive locks.

**Launch** (`launch.ts`): a work job after verified go-live (`report seed`, `brand`, `build`, `links freeze`, `validate`, one commit, one push); the tick probes the deploy and sends the launch mail.

**A person's acts:** creating scheduled tasks, power settings and the mailbox (`CLAUDE.md:52`); `enabled.*` flags; approve/schedule/go-live/changes; topic approve/reject; correction; recording `verified`; Studio steps. **Enabled now:** `tick: true, work: true`; `production, discovery, maintenance, social: false`; `review.draft: person` (`automation.json`).

---

## 3. Mail text worth quoting (from code)

Halt template (`notify.ts:107-124`):
```
Subject: [CoR] blocked: <topic>/<story> (<kind>)

NO REPLY NEEDED. A status notice: replies to it are not read. If it asks for a decision, answer the draft or release mail it refers to.

<topic> / <story> is blocked at <stage>: <kind>.

<why>

It holds the <stage> column until this is done:
<unblock>

Run folder: ...
Halted at <at> (run <runId>; the board said <stage>: <next>).
```

Release request tail (`requests.ts:210-221`):
```
Reply with one of these as the first line:
  OK                      publish now
  OK at Thursday 15:00    schedule it (your time)
  CHANGES:                then one note per line
and PAID OK (or PAID OK 1) on its own line to approve the paid links shown.
OK stands alone on its line: "OK, but ...", "OK if ..." or "OK?" publishes nothing and is asked about instead.

This request expires 2026-11-11; a changed video, article or link voids it and you will get a new one.
--
<Approver> alone decide; the automation only asked.
Request rq-...
```

Clarifications (`replies.ts:199`, `:207`; `inbox.ts:202`):
```
I could not read your reply to the release request rq-...: "OK, but hold off" is not a plain OK, so nothing was published; reply OK on its own to publish, or CHANGES: with what to change.

Reply with one of these as the first line, on its own: OK (publish now); ...

The request stays open.
```

Contradiction: `your reply says OK and then "wait for the thumbnail", which contradicts it, so nothing was published; ...` (example text mine; template real).

Refused / voided (`inbox.ts:213-215`): `Your reply to the release request rq-... could not be applied: the release changed since the request (X is now Y): a new request is needed. A new request follows when the release is ready again.`

---

## 4. Worked flows

Times UTC. All live data in 4.1 and 4.2 from `.automation/mail/*`, `inbox.json`, `publish.json`.

### 4.1 An unattended session asks and gets an answer

**Honest status:** the three real questions are **smoke tests run on 2026-11-04**, with a person answering. **No autonomous session has used `ask` for real work.** The agent-side wake-up is tested against the CLI and fake mailbox only. Below: real mechanics, then the intended flow.

Real record, two turns (`about: smoke/1`, default 60 s poll):

| time | event |
|---|---|
| 15:25:03.180 | `ASKED qn-7be0e357c42d <id> <to>`. Outbox: `kind: question, sentAt: null, attempts: 0, waiter {pid, until 16:25:03}` |
| 15:25:04.838 | sent. Subject `[CoR] smoke qn-7be0e357c42d` |
| 15:25:08 | **this ask's first poll also picks up an unrelated formal reply (uid 21) into the store** (section 4.2) |
| 15:28:55 | reply Date, 3m52s after sending |
| 15:29:36 | recorded (41 s pipeline lag). `answers: [{text: "ok"}]`. Own text: everything above `On Wed, Nov 4, 2026 at 7:25 AM <addr> wrote:` |
| 15:29:53 | follow-up `qn-4c48448831a3`, subject `Re: [CoR] smoke qn-7be0e357c42d`, with `inReplyTo` and `references`. Text: "This follow-up should appear in the same conversation as turn 1" |
| 15:31:22 / 15:32:00 | reply `ok`, recorded on the **follow-up**, not the parent (tier 1 decided, even though the subject carries the parent's id) |
| 15:32:16 and :18 | `questions --ack` on each |

Third: `mail test --await-reply` (20 s poll) subject `[CoR] video-knowledge mail test ... qn-bebcb0bde597`, answer `looks good`, Date 15:35:44, recorded 15:36:15.

Note the bodies said "This is not an approval of anything", and a reply `ok` had no effect.

Intended flow, per docs (`SKILL.md:37`; `OPERATIONS.md:142-160`; realistic example mine):

```
Agent:  npm run mail -- questions --about heat-pumps/story-7     # anything an earlier session left?
Agent:  (background) npm run mail -- ask "Which study for the chart?" \
          --text "Two sources disagree on panel-upgrade rate: A (21 sites, 38%) and B (9 sites, 22%). I will use A unless you prefer B." \
          --about heat-pumps/story-7
stdout: ASKED qn-... <message-id> <to>
Agent:  continues independent work.
Inbox:  [CoR] Which study for the chart? qn-...
Person: (phone, hours later) "A, but footnote B"
Poll:   fetch, record, correlate by In-Reply-To. ask exits 0:
        ANSWER qn-... 1 <date>
        --- answer 1 <date>
        A, but footnote B
        --- once you have accepted this for processing: npm run mail -- questions --ack qn-...
Agent:  reasons on it, acts, acks. May --reply-to with a follow-up.
```

Variations: timeout: `NO ANSWER qn-... after 60 minutes; it stays open`, exit 1, status `unattended`; a reply still lands on the next fetch and is marked `late`. Session died: waiter pid dead, same; next session sees it via `questions --unseen --fetch` or the digest's Questions section: `qn-... answered, not yet accepted (npm run mail -- questions --ack qn-...) (<about>): <subject>` (`digest.ts:28-31`). Tested: `ask-cli.test.ts:88`.

**[unverified]:** whether a real `claude -p` process waits for its background `ask`, or exits leaving it orphaned or killed. The doc says "woken when the command exits", without a recorded run under `-p`.

### 4.2 Release approval by reply

**The real run, 2026-11-03/04. Story: "What a Heat Pump Really Costs to Install, and What Help Is Left".** Video plus 3 Shorts, 4 outputs.

| time | event | source |
|---|---|---|
| 11-04 03:18:17 | `approval-requested`, `rq-4257256a18e5`, `release: d6da6ee6e8`, outputs [video + 3 Shorts], `expiresAt 11-11` | ledger |
| 03:18:27 | outbox entry recorded | outbox |
| 03:18:29 | sent, attempts 1. Subject `[CoR release] What a Heat Pump Really Costs to Install, and What Help Is Left (rq-4257256a18e5)` | outbox |
| 03:18:29.6 | `message-sent` on ledger; run halts `awaiting-person`: "the release of ... awaits approval: request rq-..." | ledger, halt.json |
| **07:48:04** | **Approver replies `OK`** (from a mail client: own text `OK`, then `On Tue, Nov 3, 2026 at 7:19 PM <addr> wrote:`). Text total 10,695 chars, nearly all quote | received |
| 15:23 | mail-module cut-over: legacy state backed up, "fresh start" | backup README |
| 15:25:08 | **Fetched by the smoke `ask` of 4.1**, threaded to the request, not read as anything by `ask` | received `fetchedAt` |
| 15:44:06 | `decide` applies: 4 `approved` (`via.checklist: asserted-by-email`), `published` for the video, `decided` (`verdict: ok`, `via.channel: email`) | ledger |
| 15:44:10 | inbox: `applied:ok`, request recorded | inbox.json |
| 15:44:17 | first Short goes live by the tick | ledger; commit `2cff7e1` "first tick: main video and the-panel-upgrade public" |
| 15:44:18 | schedule `due` entries with `why: moved` | schedule.json |
| 15:44:22 | **Halt mail** `[CoR] blocked: heat-pumps/... (awaiting-person)`. See below | outbox |
| ~15:46 | next tick: a further Short public (`d4dd886` "second tick") | git |

The commit body: "The stored OK on rq-4257256a18e5 applied once by the inbox. Ledger events only."

Three lessons in the record **[inference from timestamps]**:

- **The 8-hour gap was the supervising system, not email.** Reply to effect was 7h56m. The tick is documented as a person's scheduler; `scheduled-tasks` is not in `readiness.json`, and the commits read as hand-run ticks ("first tick", "second tick", ~40 s apart). So the latency budget is `human + polling cadence + whether anything is polling`, and here a person ran it. **[unverified whether a scheduler existed]**
- **Separation worked unprompted:** an `ask` poll ingested a release OK and did nothing with it; 19 minutes later the adapter applied it. That is the "one inbound pipeline, consumers read the store" design doing its job on a live release.
- **A wart:** 12 seconds after approval, the system mailed "blocked ... awaiting-person ... awaits approval", because `run/halt.json` still existed: only a resumed run clears it, and this was the first tick to see it. A stale status notice right after the decision. Not reviewed in the repo as a bug **[my observation]**.

The earlier fixture rehearsal: `rq-b8718cc73558` 2026-11-03, `[CoR release] [fixture ...] Has a leap second ever been taken away? (rq-...)`: requested 05:22, approved via mail at 05:50 and `decided` at 05:59, with the fixture going **unlisted** only. Between them, `verbFailed`: halt `[CoR] blocked: test-fixture/... (step-failed)` at 05:50 **[inference from timing that the first decide failed and was retried; ledger events at 05:50:09 and 05:59:35 fit it]**. No duplicates, one `decided`.

**The real release mail did not have the "ACTION NEEDED" guide**: it was sent 03:18 UTC, and `f98227a` landed 03:42 UTC. The real request mail starts "This is the whole publication of..." (from its quote).

**The voided flow. Never happened live** (2 `decided` events exist in all ledgers, both `ok`; zero `void`). Tested in `tests/automation/release.test.ts:173`, `publishing/tests/decide.test.ts:167`, `:331`. There are **two distinct paths**, by code:

Path A: build moved, no new request yet.
1. Request `rq-A` binds sha X. Person hasn't answered.
2. An output is re-packaged; the manifest now says Y.
3. Person replies `OK` in thread `rq-A`.
4. `decide` -> `decideProblem`: `the release changed since the request (X is now Y): a new request is needed`. Exit 2. Nothing written.
5. Adapter (`inbox.ts:211-218`): `refused:` recorded and a mail back: "Your reply to the release request rq-A could not be applied: the release changed since the request (X is now Y): a new request is needed. A new request follows when the release is ready again."
6. Release loop: `openRequest(ledger, Y)` is null, so `publish request`.

Path B: the loop already re-requested.
1. `publish request` sees undecided `rq-A` with a different sha and appends `decided rq-A verdict: void note "the release moved from X to Y"`, then `approval-requested rq-B` (`publish.ts:1356-1372`). Mail `[CoR release] <title> (rq-B)`. A resend of `rq-A` would render null (`tick.ts:110`).
2. Person, reading the old mail, replies `OK` to `rq-A`.
3. CLI finds the existing `decided` and **exits 0** with `already recorded: decided rq-A (void) by <name>` (`decide.ts:107-113`).
4. Adapter regex finds `earlier = 'void'`, different from `ok`: mail: "The release request rq-A was already decided (void); this reply (ok) was not applied. A change to a live release is a new output or a correction, by hand." (`inbox.ts:237-245`.)

The Path B wording is misleading for a void (nothing is live; the person just needs `rq-B`). I found no test of this exact wording for `void` **[my reading of the code; path not exercised]**.

Either way the old OK never publishes the new build. That is the central guarantee. **Draft binding is analogous but weaker:** `draft-accepted.json` carries the build sha; `accepted.build === main.build.sha` else the mail is re-offered (`release.ts:504-508`); no id, no expiry.

### 4.3 A halt mailed, then handled

Real, the bug-finding one. 2026-11-03, a Short draft:

1. 20:11:56: inbox handled uid 16 `applied:draft-changes`: person's notes written to the ledger.
2. A Short's agent run was live. The ledger write landed inside the step; the tree guard treats it as an unauthorised edit, reverts, and halts.
3. 20:14: `[CoR] blocked: heat-pumps/.../shorts/heat-pump-vs-furnace-plus-ac (unexpected-edit)`.
4. Commit `523a46c` (21:12 UTC): "a reply on a story with a live run waits for the next poll. The ledger write would land inside an agent step and the tree guard reverts it: a Short halted unexpected-edit on the first real run. The message is left behind, as a failed verb's is."
5. Pinned: `inbox.test.ts:304`. Second such halt at 21:17 on another Short **[before the fix reached the running process? unverified]**.

Linkage of steps 1 to 3 is **[inference from timestamps plus the commit message]**.

Routine shape, real `run/halt.json` rendered through the template:
```
Subject: [CoR] blocked: heat-pumps/decision:does-the-upfront-cost-eat-the-savings (awaiting-person)

NO REPLY NEEDED. A status notice: replies to it are not read. If it asks for a decision, answer the draft or release mail it refers to.

heat-pumps / decision:does-the-upfront-cost-eat-the-savings is blocked at packaged: awaiting-person.

the release of heat-pumps decision:does-the-upfront-cost-eat-the-savings (youtube, short:the-panel-upgrade, short:heat-pump-vs-furnace-plus-ac, short:tax-credit-ended-2025) awaits approval: request rq-4257256a18e5

It holds the packaged column until this is done:
reply OK, OK at <when> or CHANGES: to the release email (rq-4257256a18e5), or approve each output on the review page
```
Body reconstructed from `halt.json` + template; bodies of non-questions are not stored, and any unblock of `kind: run|fix` is fenced in backticks.

Handling loop: person fixes the cause or decides elsewhere. Halts aren't cleared by replying. Next tick, `dueResumes`: if the board's next-step answer moved, it queues `why: moved`; `work` resumes. Unmoved and old: `stuck`. Halt gone: key forgotten; recurrence mails again. **That is why `automation/preflight` was mailed 5 times on 11-03**, each a resolved-then-recurring outage of a preflight check.

Why halts exist as a channel at all: content roles have no shell. A halt is also the only "question" they can ask.

Real replies to halts: `Re: [CoR] blocked: ...` outbound kind `reply` at 19:40 and 21:25, and `ignored:not a reply to a request...` for uids 15, 18, 20 **[inference: the person replied to halt mails, which are ignored, and a supervising session answered by hand; the ignored mails' subjects and bodies aren't retained in the pre-module records, and the sender of those `reply` mails is not recorded; `inbox.ts` produced no `clarified` outcomes, so they weren't clarifications]**. Then 03:42 UTC: `f98227a`, "every mail opens with what a reply to it does".

### 4.4 A CHANGES reply routed into work as notes

**Mechanism** (`inbox.ts:253-308`, `:210`; `decide.ts:144-159`; `runner.ts:98-145`, `:503-530`):

1. Person replies in a draft or release thread:
   ```
   CHANGES:
   [2:31 sc20 s31] Say "field test", not "survey"
   [3:05 sc27] The chart label overlaps the axis
   short:the-panel-upgrade The hook is too long
   ```
   (example mine; format from `requests.ts`, `replies.ts:141-154`, `decide.ts:147-153`.)
2. Parsed to `{text, seconds, scene, sentence}`.
3. Draft: `publish request-changes ... --via email:<id>`. Release: `publish decide --verdict changes --note ... --at-seconds ... --scene ... --sentence ...`. Records `changes-requested` per output on the current build; a release also records `decided (changes)`.
4. `moved()` queues the story. Next tick notes it; `work` resumes it.
5. `pendingSendBack` reads the ledger's latest `changes-requested` on the current build: "The ledger is the one record of a send-back; the runner reads it and never decides the verdict." Key = build + hash of notes, so it runs **once per request** (`run/notes-pass.json`).
6. `notesPassSteps` **routes by placement**: sentence or unplaced note goes to `script -- send-back` and the script writer's brief; a scene-only note goes to `video-fix.md` and `video -- check`. The board then requires re-review, storyboard, lock, render as usual.
7. New build, new manifest, new sha, new request. The cycle closes.

**Real.** All three `changes-requested` events in every ledger are on one draft, `inflation-2026/decision:do-tariffs-raise-prices`, build `43eb124924`, all `via.channel: email`. The first reply, exactly as the ledger recorded it, as **five notes**:

```
1. i dont think this should be a video for spending. spending should be more
2. about thigs cosumers would be able to buy or choose. this video seems more
3. political in nature. leave this video alone, and choose a new video to
4. produce that is more inline with the channel. when you get this message,
5. send an email back to this saying you are on it.
```

Two findings, **both unaddressed in code as of HEAD** (`grep flowed|unwrap` empty; `replies.ts:224-226` still splits per line):

- **The mail client hard-wrapped one paragraph, and "one note per line" split it mid-sentence into fragments.**
- **The person used the grammar's only free-text slot to give an editorial decision and a process instruction.** Grammar saw "changes". What actually handled it: a supervising session parked the story and committed `8dc4033`: "[the approver], by reply to its draft mail: not a video for the Commission on Spending, leave it alone. ... a person's park holds against a moved board and a pending draft step." Then `Re: [CoR draft] ... Who Really Pays for Tariffs?` at 17:05, 5 minutes after the commit, presumably the "on it" **[inference]**.

The next two replies in the same thread were outright task prompts, also recorded as notes (excerpts, line-split as stored, 6 and 10 notes):

> Inspect validate.log for inflation-2026 / decision, identify and / fix the root cause of the validation failure, add regression coverage if / needed, rerun validation, and resume the existing run without restarting / completed work, changing editorial content, approving the draft, uploading, / or publishing anything. If the issue cannot be safely resolved, leave the / run halted and report what requires intervention.

> Before starting another run, audit the repository for uncommitted / changes... Do not enable unattended automation, create / schedules, push, approve drafts, or publish anything without separate / authorization. Report the repository status, fixes made, and the new run's / progress.

Commits `7e4e4ed`, `b42d233` show a session recording them ("the second/third reply on the tariffs draft, recorded by the inbox"). `ask` was built the same day. The plan cites three reviews by the approver and does not cite these replies **[link is inference]**. Still true: **the person cannot start a conversation by mail.** New unthreaded mail: `ignored`, listed by `unmatched` at best. This is the channel's biggest asymmetry.

These notes also would have gone to the script writer as `unplaced` if the story hadn't been parked: **a free-form instruction reaching an agent by the formal route, with the person's authority attached to it** **[inference]**.

---

## 5. What went wrong, what was learned

| # | Event | Evidence | General lesson |
|---|---|---|---|
| 5.1 | **Mail that doesn't say what a reply does gets the wrong reply.** Replies to status notices vanished; every mail now opens with `ACTION NEEDED`/`NO REPLY NEEDED` | `f98227a`; uids 15, 18, 20 ignored [motive is inference] | The message's first line is the interface. A channel that silently ignores input needs to say so before the input |
| 5.2 | **"OK, but hold off" risk.** Parsing first-line `OK` wasn't enough; a later `don't` line could contradict. Fix: strict OK, then a stoplist | `bfe19aa`, `1f17239`; `replies.ts:162-203`, `replies.test.ts:42` | Authority parsing fails closed. Prefer one extra round trip to one wrong publication |
| 5.3 | **The lock's evidence.** Plan Revision 13 rename-aside could displace a live owner between two recoverers. Revision 21 chose a "rename-token" lock with "a short proof". Measured: renaming one token file to distinct names had more than one winner in 40/40, then 100/100 (C:) and 95/100 (F:) rounds. `mkdir`, `openSync 'wx'`, prepared-dir rename: 0 of 100 each | `core/README.md:50-68`; progress Task 2; `primitives-*.log`; `177efe0` | Measure the primitive. **"Cause not investigated"** is written down, and "A hundred clean rounds is evidence, not proof". Only Windows 10 NTFS, Node 24. A proof on paper was wrong on the actual filesystem |
| 5.4 | **Windows EPERM under load** crashed the lock: `scandir` on a directory being deleted. Now contention | progress Task 3 | Exercise concurrency with real processes |
| 5.5 | **Non-idempotent answer recording.** Outbox written before received; a crash refetched and doubled the answer. Now keyed by message | `bb87efe`; `received.ts:98-101` | Multi-file state: pick the write order, then make the replay idempotent |
| 5.6 | **`ask` conflated receipt and acceptance.** Plan had `ask` set `acknowledgedAt` on return. Overruled: an agent dying between read and act loses the answer | progress pre-flight ("cost if wrong: an answer vanishing...") | Separate "recorded" from "accepted by the consumer", like a queue's ack |
| 5.7 | **`lookup` returned one entry.** Ambiguity was invisible. Changed to return all | progress pre-flight | Never let a helper hide the second candidate |
| 5.8 | **Reply during a live run** tripped the tree guard (section 4.3) | `523a46c` | An inbound decision is a concurrent writer. Defer it, don't race the agent |
| 5.9 | **Due list replaced.** The tick overwrote the queue the inbox wrote the same pass: a draft OK did not resume, and another story ran | `49bb52d` | Two writers in one pass; merge, don't replace |
| 5.10 | **`attemptSend` threw on "someone else is sending"**, so a live sender on the last attempt read as `failed` | `bb87efe` | Distinguish "not me" from "failed" |
| 5.11 | **Retries forever.** Nothing in the tick may: bounded to `MAX_TRIES` then a single halt | `bfe19aa`; `publish-due.ts:7-9` | Every automated loop ends in a person |
| 5.12 | **`--poll 0`** near-tight IMAP login loop; rate-limit risk | `d31fc53` | Validate before the first side effect |
| 5.13 | **Boundary test missed leaks.** `tsc` follows imports outside `include`; set `rootDir`; the negative check now exits 2. A vocabulary scan caught a comment naming host fields | progress Task 7 | Test your test: check the boundary fails when violated |
| 5.14 | **A 90-day limitation removed:** unprocessed formal replies archived; now `keepReceived` | progress Task 6 | Retention keyed to "nothing is owed", not age |
| 5.15 | **Hard wrap splits notes** (section 4.4). Open | ledger; `replies.ts:224-226` | Line-oriented grammars meet email's wrap; design for it |
| 5.16 | **Stale status mail after approval** (section 4.2). Open, my observation | outbox + ledger | Status notices need to re-check truth at send time |

Process note: `177efe0`, `855125f`, `f6022e3` are deletion passes. Two ledger ruling lines say tests weren't watched failing first (progress Tasks 4 and 6). Candid; useful for a post on agentic coding.

**Timeline:** reply grammar `f4b5e77` 2026-11-01. First live mail 2026-11-03 01:31. Mail module designed and built in one day, 2026-11-03/04, nine `mail:` commits, by an SDD plan after the first day of real use (the module exists because a real run exposed the need) **[inference]**.

---

## 6. Limits and caveats

**Capability limits.**
- The person cannot initiate. Only replies are matched.
- One person, one machine. `to` is one address. The lock is local and measured on one platform. "a network filesystem above all" must be re-measured.
- No attachment inbound; reply attachments stay in `.eml` only. Outbound attachments limit 5 MiB.
- Plain-text semantics: HTML-only is stripped by regex (`transport.ts:97-114`).
- Polling, not IDLE: 60 s default; each poll logs into IMAP (`ask.ts:6`). Every `ask` polls independently.
- `.eml` are never pruned; `archivedKeys` reads every archive once per fetched batch.
- `ask` needs a surviving background process for the wake-up. Resumption beyond that is by discovery.
- A halt's mail can be stale at read time.
- Bottom-posted reply: formal clarification; question gets quote text mixed in.

**What email does not guarantee.** Delivery, order, sender identity, promptness. Message could land in spam: no read receipt. **An unread mail is indistinguishable from an unanswered one** apart from expiry and the digest, both from the same mailbox. A failed-send list goes through the same mail channel **[inference]**; `/admin/live.json` is the alternate surface.

**Latency, real.** Reply composition 1m27s to 3m52s on deliberately attended smoke tests; pipeline lag 30 to 41 s at 20 to 60 s polls. Real release: 4.5 h human, then 8 h to apply due to no running tick. **Draft-to-release:** minutes to hours with humans.

**Costs.** No model cost while waiting. One mailbox and an app password. Dependencies: `nodemailer 10.3.1`, `imapflow 2.10.0`, `mailparser 3.14.1`. No server.

**Exercised, exactly.** Snapshot 2026-11-04 ~15:45 UTC. From `backup-2026-11-04/outbox.json` (34 legacy entries) + live `mail/outbox.json` (5, one migrated):

| Sent, all on first attempt | count |
|---|---|
| halt | 20 |
| draft-request | 7 |
| reply (`kind`; no clarification among them per inbox outcomes) | 4 |
| question | 3 |
| release-request | 2 |
| test | 1 |
| digest | 1 |
| **batch, correction-request, launch** | **0** |
| **Total** | **38** |

Attempts > 1: 0. **So resend, claim contention and exhaustion have never run live.**

| Received: 24 UIDs (21 through the adapter + 3 answers to questions) | count |
|---|---|
| `ignored: not from the approver` (pre-existing mailbox mail) | 6 |
| `ignored: not a reply to a request this automation sent` | 5 |
| `applied:draft-ok` | 4 |
| `applied:draft-changes` | 4 |
| `applied:ok` | 2 |
| answers to `ask` questions (`ok`, `ok`, `looks good`) | 3 |
| `clarified`, `refused`, `failed` outcomes | **0** |

Period: about 38 hours, 2026-11-03 01:31 to 11-04 15:44. The live outbox will grow; re-count before publishing. Halts are the majority (53%): the channel's dominant real use is telling a person what's stuck.

Live ledger events through email, all ledgers: 2 `decided` (1 fixture, 1 real public release), 3 `changes-requested`, 0 `void`, 0 `expired`.

**Exercised, by tier.**

| | Status |
|---|---|
| Send and receive; draft OK; draft changes; release OK to public via reply | **Used in anger.** Real video public by reply |
| `readiness.json` (a person's recorded verification) | `approval-mail-send`, `approval-mail-receive`, `decide-by-reply`, `youtube-go-live`, `youtube-upload`, `maintenance-scan`. Evidence for decide is the *fixture* ledger, 2026-11-03, predating the module |
| Not in `readiness.json` | `correction-by-reply`, `scheduled-tasks`, `cloudflare-deploy-probe`, `x-post`, `research-pipeline`, `discovery`, `agent-draft-review-shadow` |
| **`ask` is not a readiness integration at all** (`INTEGRATIONS`, `readiness.ts:61`) | Smoke-tested live 3 times, by hand |
| `OK at <when>` (schedule), `PAID OK`, clarifications, stoplist, refusal mail, void, expiry/renewal, batch, correction, late reply, follow-up ambiguity, duplicate copy, crash recovery, UIDVALIDITY, archive, lock takeover | **Tests/fixtures only.** No live occurrence in the records |
| The module's archive | Never run in effect: nothing is 90 days old |
| Autonomous agent calling `ask` | **Never** |
| Scheduler driving the tick unattended | **[unverified]**, evidence points to hand-run |

Test suite: `validate.log`: 135 files, 1871 passed, 1 skipped, on the module's final candidate. Mail module: 148 `it(` in 12 test files; plus `tests/automation/{inbox,replies,notify}`. Real-process coverage via `fileFakeMail` (`MAIL_FAKE`), with `crashAfterSend`/`crashBeforeSend` calling `process.exit(137)` (`transport.ts:157-160`). e2e/`check` logs exist; not read in detail.

The whole of the module is **under a day old** at the snapshot. Say so.

---

## 7. How app-agnostic is the core

**Lines (`wc -l`):** core 1,302: `outbox 321, transport 228, received 182, ask 150, mutex 128, types 99, thread 82, index 68, io 44`. Of `transport`, about 110 lines are the two fakes. Adapter 390: `cli 254, cor 113, index 23`. Tests 2,435 in 14 files.

**App-side orchestration** (separate): `inbox 480, replies 287, notify 172, digest 159, mailer 88`, plus `requests 621`, parts of `tick 273`, `publish-due 245`, and `decide 212`. Generic plumbing is 1.3k; the meaning is at least 2k. Fair summary: **the channel is the small half.**

**Enforced three ways** (`src/modules/mail/README.md:18`):
1. `selfContained: ["src/modules/mail/core/"]` in `tests/boundaries.json:174`, walked by `tests/boundaries.test.ts`: only sibling imports, `node:*`, packages. "never allowlistable".
2. `npm run typecheck:core`, inside `check`: `core/tsconfig.json` with `rootDir: ".."`, compiling the core plus standalone fixture only; a leak fails TS6059. Note `tsconfig` `extends` the repo's root, adjust on copy (`core/README.md:27`).
3. `tests/standalone.test.ts`: core through public `index.ts`, its own unrelated addresses, `FakeMail`, a two-turn conversation, recovery, duplicate fetch, archive, plus a source scan for host vocabulary.

Imports verified from source: only `node:crypto, fs, path`, `nodemailer`, `imapflow`, `mailparser`, siblings. API: `mailCore(cfg, transport)` with `init, send, fetch, ask, acknowledge, questions, outbox, unmatched, findOutbox, archive`. `MailTransport` is two methods: `send`, `fetchSince`.

**Not extracted:** "`core/` is ready to copy into another TypeScript project; it is not extracted." Not a package. Never run in another project **[only the fixture]**.

| Generic (core) | App-specific (adapter/orchestration) |
|---|---|
| Outbox, claim, retries, Message-ID | Mail kinds, renderers |
| Fetch, cursor, received store, retention | Which replies count as handled, `keepReceived` |
| `ownText`, correlation tiers | `originOf`, request-id agreement |
| Mutex | Paths, `.env`, `[CoR]` prefix |
| `ask`, lifecycle, ack | Channel policy; `about` conventions |
| `kind: string`, opaque `meta` | The reply grammar |
| | `decide`, `releaseSha`, `automated:`, expiry |
| | Halts, digest, notes routing |

**Leaks into genericity:** `qn-` id pattern is hard-coded in `thread.ts:34` (harmless). `legacy*` config for one-time migration (a host-specific residue, though abstracted). `libraryTransport` is fixed to `secure: true`, `INBOX`, password auth, no OAuth. `subjectPrefix` adds to questions only. Duplicate primitives in `core/io.ts` (a stated trade-off). The whole model is pid-based and same-machine.

**The takeaway for readers:** the grammar and authority layer is what you'd rewrite for your own system, and that's the correct boundary: the core says "It does not own what a reply means" (`core/README.md:5`).

---

## 8. Terminology

| Repo word | Precise meaning | In an app-agnostic post |
|---|---|---|
| **halt** | A run stopped with a structured `kind`, `why`, `unblock`; file plus journal | **Keep**, define once: "a structured stop" |
| **tick** | One short idempotent control-plane pass, run by a scheduler | "control-loop pass" or keep "tick" with a gloss |
| **work plane** / work | One long job per process | "worker" |
| **outbox** | Every sent mail, recorded before sending | **Keep** (known pattern) |
| **received store** | Every fetched mail, once, correlated once | "inbox log" or keep |
| **ask** | A question: outbox entry with an expected reply | **Keep** as a verb |
| **answer** | A reply's own words on a question | Keep |
| **consumer** | Whoever accepts the answer (`--ack`) | **Keep**: queue language suits |
| **ack / seen / unseen** | Acceptance, distinct from receipt | Keep |
| **waiter** | `{pid, until}` of the blocked process | Keep |
| **awaiting / unattended / late** | Derived statuses | Keep |
| **formal reply / formal authorisation** | Reply in a request thread, read by grammar | **Keep**, the core distinction; pair with "words vs verbs" |
| **general communication** | `ask` | "conversation" |
| **request** (`rq-`, `pb-`, `ar-`) | An open ask for a decision, bound and expiring | "approval request" |
| **decide / decided / void / expired** | Verb and its outcomes on the request | Keep |
| **clarification** | One mail back; `kind: reply`, nothing applied | Keep |
| **release** / `releaseSha` | Hash of the whole publication | "**the artifact hash**". Translate |
| **manifest** | What the request binds | "manifest". Keep |
| **build** | mp4 sha | "build" |
| **notes pass**, **send-back** | Routing notes to writers | "feedback pass" |
| **board** | The production state machine | "state machine". Translate |
| **story, topic, Short, commission, Studio, draft/final** | Domain | **Translate:** "work item", "publication", "derived output" |
| **approver** | The one person | "supervisor" in prose, "approver" for decisions |
| **role, content role** | Agent permission set | "agent without a shell" |
| **`automated:`** | Prefix naming a non-human actor | Keep literally |
| **via** | How a decision arrived | "audit field" |
| **Implemented / Verified / Enabled** | Three readiness states kept apart | **Keep**: worth a sidebar |
| **mutex** | Prepared-directory lock | Keep |
| **claim** | Per-message live-sender marker | Keep |
| **adapter** / core | Host binding vs reusable | Keep |

Avoid "signed" for the request id; say "an HMAC-derived unguessable id". Avoid "guarantee" for the lock; the repo says "observed".

---

## 9. Proposed visuals

### V1. Question lifecycle (state machine)

States: `unsent`, `failed`, `awaiting`, `unattended`, `answered`. **Derived from durable fields, not stored**: label this. Two flags on `answered`: `late`, `seen`.

Transitions:
- *(start)* -> `unsent`: `ask` records with `messageId`, `sentAt: null`, `waiter`. Before any network. If `timeoutMs=0`: fire and forget.
- `unsent` -> `awaiting`: send ok, waiter alive and before `until`.
- `unsent` -> `unattended`: send ok, no live waiter (e.g. resent by tick after a crash).
- `unsent` -> `failed`: attempts >= 3 and no live claim.
- `unsent` -> `unsent`: retry with the **same** Message-ID, after 10 min by tick, or next poll by waiter.
- `awaiting` -> `unattended`: timeout (exit 1) or pid dies. **Question stays open.**
- `unattended` -> `awaiting`: `ask --resume`.
- `awaiting` -> `answered`: a fetch records a reply; `ask` exits 0.
- `unattended` -> `answered`: any fetch (the tick, another `ask`, `--fetch`). `late` = true.
- `failed` is not `--resume`-sendable: `ask` loop's attempts check stops it; the doc says "fix the mailbox, then ask again". Draw as terminal for that entry. It **stays live and listed** (progress Task 6).
- `answered (unseen)` -> `answered (seen)`: `questions --ack`. Explicit, separate.
- `answered (seen)`, older than 90 days -> archived. **Only this path archives.**

Caveats to draw: a further reply on `answered` is appended, no state change. Unsent can also jump to `answered` in code (reply proves arrival, `resendDue` skips): rare; omit or footnote. Side band: "`ask` process exit is not a state change", the key insight.

### V2. Send and receive pipeline, with the lock boundary

Two swimlanes across a vertical **lock boundary**: left inside `withMutex` (synchronous, local files), right outside (network). Order matters.

**Outbound:**
1. [in lock] `recordOutgoing`: entry + Message-ID.
2. [in lock] claim + `attempts += 1`. Refuse if `sentAt`, live claim, or exhausted.
3. [**out of lock**] SMTP `send`. Crash here: possible duplicate, with same id.
4. [in lock] `sentAt` or `lastError`; clear claim only if own token.

**Inbound:**
1. [no lock] read cursor.
2. [**out of lock**] IMAP `fetchSince(lastUid)`. UIDVALIDITY changed: refetch from 0.
3. [in lock] for each mail: dedupe by key -> save `.eml` -> `correlate` -> append to `received` -> append `answers` on a live question.
4. [in lock] write **outbox first**, then received with cursor. Crash in between: refetch, no double.
5. [in lock] archive completed.

Consumers read the store, no lock, each with its own "handled": `ask` (its entry's answers), `questions`, inbox adapter (handled list), each drawn as a separate reader off one store. **Only one arrow goes to IMAP.** Note: `ask` and the tick both call the same fetch; whichever fetches first, nobody loses. Annotate the lock: "prepared-directory rename; recovered from a dead pid only, never by age; one machine". Include "no network inside the lock" as the headline.

### V3. The authority boundary: words vs verbs

Center: one reply arrives, one store. A fork on *what its thread is*:

**Left, words.** Thread = `question`. -> Agent receives own text. -> Agent reasons, might revise, re-render, ask again. **Stops at a wall labelled** "cannot approve, schedule, go live, approve paid links, approve topics, correct". Nothing in the module reads the words.

**Right, verbs.** Thread = request kind. Gates in sequence, each with its failure:
1. From equals approver -> else `ignored` (weak: header only; mark in a warning colour).
2. Thread resolves to request -> else `ignored`.
3. Request id in subject/own text equals thread's -> else `ignored`.
4. No live run on the item -> else *wait for next poll*.
5. Grammar reads the first line -> else *one clarification; stays open*.
6. `decide`: not decided, not expired, **`releaseSha` unchanged**, `by` not `automated:` -> else *refusal mail*.
7. Effects, idempotent, `decided` last.

**Bottom, a third lane, ignored:** thread = halt/digest/launch/none. Mail guide says "replies are not read".

**Overlay "what is not protected":** a dashed attacker arrow reaching gate 1: anyone who saw the request mail and can land a forged From passes 1 to 3. No DKIM/SPF read. Also a shell with `--by "<name>"` skips to 6. Do not imply crypto authenticates sender. `APPROVAL_SECRET` belongs on the "id is unguessable" annotation only.

A small inset: release/`rq-A` binds sha X. Sha moved to Y: OK refused, or rq-A void and rq-B issued. **Old OK never applies to new artifact.**

### V4. One worked timeline: the real release

Horizontal, time in UTC, not to scale; with a break in the axis at 07:48 to 15:25.

- 03:18 request recorded, sent; run halts awaiting.
- 07:48 OK typed (4.5 h).
- ... nothing polling ...
- 15:25 a smoke test's `ask` poll stores the OK, and does not act.
- 15:29 and 15:32: `ok`s to questions: words, no effect. Draw beside the OK with same text, opposite meaning: **same word, same inbox, different result.** (Note the reply `ok` went to threads of `kind: question`.)
- 15:44:06 tick: inbox -> decide -> 4 approved, video live, decided.
- 15:44:17 first Short.
- 15:44:22 stale "blocked ... awaits approval" notice (annotate: a wart).
- ~15:46 second tick: next Short.

Lanes: person, mailbox, store/agent, supervising system. **Honest caption needed:** the ticks were run during cut-over, likely by hand; not representative latency. Say so.

---

## 10. Suggested post spine (take or leave)

1. An agent needs you and you're not there. Three bad answers.
2. A mailbox is already a queue: durable, threaded, on your phone. Show `ask` output.
3. Two things that must not share semantics. The `ok` recorded at 15:29 that did nothing and the `OK` applied at 15:44 that published, in one inbox.
4. Authority in layers: thread, id, grammar, bound hash, verb. Show `OK, but...`.
5. What is not protected, plainly: From is a header. The HMAC id is a capability.
6. The plumbing that makes the rest possible: outbox, one reader, lock boundary, derived status, ack.
7. What reality did: the hard-wrapped notes; a task prompt typed into `CHANGES:`; the reply that raced the agent; the lock primitive that lost the race. Replies to mail that ignored them.
8. Nothing resumes by itself, and why you might want that.
9. Limits; what's been exercised (under a day old; 38 mails; no autonomous `ask`).
10. Pattern checklist.

**Checklist for a reader's system:** Record before send. Stable id. One reader. Derive status. Separate receipt from ack. Words vs verbs. Bind approval to a hash. Fail authority closed. Key effects by request, not by copy. Every mail's first line says what a reply does. Decide what happens to unmatched replies, and say so. Never hold a lock across the network. Bound every retry. Say what you don't authenticate.

---

## 11. Doc staleness and contradictions found

1. **"Signed."** `src/modules/mail/README.md:3` "signed manifests"; `CLAUDE.md` "signed with APPROVAL_SECRET"; `docs/system-model/rules.json:173`: "Request ids in approval mails are signed". Code: an HMAC-derived id, never verified, and the manifest isn't signed (section 2.6).
2. **`docs/OPERATIONS.md:132`** says the tick sends the draft and release requests. Code: the **release loop in the work plane** sends them (`release.ts:448`, `:508`); the tick only sends renewals (`publish-due.ts:241`).
3. **Plan vs code:** the plan's Global Constraints and Revision 21 still describe the rename-token lock; code is the prepared-directory lock, per Task 2 ruling. Revision 15 still says `ask` sets `acknowledgedAt`; code doesn't. Revision 14's archive rule (answered is enough) and its 90-day limitation are superseded. The plan's stale parts are explained by progress.md.
4. **Plan's `readApi`** list is larger than `src/modules/mail/index.ts` after `177efe0`.
5. `src/modules/mail/README.md:13` test list omits `ask`, `ask-cli`, `standalone`.
6. `core/received.ts:131` orphan doc comment ("Replies from the person nothing could take...") sits on `RETENTION_DAYS`; it describes `unmatched`, at `:177`.
7. `OPERATIONS.md:170` "only the first reply's effect counts per question or request": for a question every reply is kept and returned; the first determines `answered` only.
8. The Path B void wording (`inbox.ts:240`) speaks of "a live release" when nothing is live.
9. `CLAUDE.md:52` "at-least-once... a decision is keyed by its request" holds; note a **duplicate copy of a `reply`** is untested live.

## 12. Could not verify

- Slack/dashboard comparison reasoning: not found in repo; marked inference.
- Whether a scheduled task drives the tick; `mail test` fixture from 11-04 absent from `tests/fixtures/mail/` though the mail ran with waiter; cause unknown.
- Bodies of non-question mails and pre-module replies (only `kind`, subject, times, ledger notes survive). Uids 15, 18, 20 contents unknown.
- Who sent the 4 `reply` mails.
- Any provider-side spoof filtering for this mailbox.
- `claude -p` plus background `ask` behaviour.
- `.env` and `.secrets/` not read, as instructed.


---

# Validation pass on the finished draft

# Validation: supervising-agents-by-email

Repo at HEAD 9f18ed7 (the brief read d4dd886). Records read at 2026-11-04 about 16:08 UTC. Paths are relative to F:\github\video-knowledge; "mdx:N" is a line of the draft. Inferences are marked. `.env` and `.secrets/` not read; nothing run except reads.

**New since the brief.** At 16:07:30 UTC a session mailed a real question (`qn-51a98068fb02`, about `heat-pumps/release`, sent with `--timeout 0`: `waiter.until` equals its creation; `.automation/mail/outbox.json`, last entry). It reports the release and offers a launch decision. Several findings rest on it.

## BLOCKING

**B1. The prompt's authorization (your point 1).**
Draft (mdx:100): "It grants, while I am still at the keyboard, a sequence that session and I have already discussed, and it names the sequence. It does not widen once I leave. If the agent mails "shall I also publish the other one?" and I answer "sure", the agent gets the word "sure" and still has to go through the formal request."
Problem: this reads as a mechanism. No code or rule knows such a grant exists.
- The repo's rules go the other way. `docs/OPERATIONS.md:114`: "The person's acts are never a run's: ... release approval, scheduling, go-live, paid links". `.claude/skills/produce/SKILL.md:66`: "publishing is a person's, never this run's." `docs/OPERATIONS.md:151`: "A conversational 'go ahead' is not an approval". Readers will set that against the prompt's own "You have my authorization", since mdx:98 says "'Go ahead' is not an approval" flatly two paragraphs earlier. The repo draws no at-the-keyboard versus by-mail line; the honest difference is that the keyboard is authenticated by presence and From is not. Say that.
- If the sequence includes a person's act, the session can only run the by-hand verbs under his name: `publish approve --by "<name>" --checked <n>`, then `publish go-live` (`OPERATIONS.md:219`), or `publish decide --by "<name>" --via cli:...` (`publishing/cli.ts:159-167`, `:385`). `--by` is a string; go-live does not even need it, because it defaults to `PUBLISH_BY`, else git's `user.name` (`cli.ts:42`, `:142-148`, `:169`). The `automated:` check is a prefix test (`decide.ts:70`, `publish.ts:1062`), so an honest session naming him passes. The ledger then cannot tell this from him typing it. That is the exact hole mdx:151 describes. Real precedent of a free-form name: an `approved` event with `by` "<person> (OK by chat, 2026-11-04)" on `short:tax-credit-ended-2025` at 02:17:52 (`topics/heat-pumps/scripts/decision-does-the-upfront-cost-eat-the-savings/publish.json`; commit 0bdbb42).
- What the records show actually happened needs none of that. The authority came from the mail `OK`. `decided` has `via.channel: email`; the session only ran ticks ("Your stored OK was applied exactly once", "Tick 1, 2, 3" in qn-51a98068fb02; commits 2cff7e1, d4dd886, 3b21dd2 "Ledger events only"). Shorts inherit `decided.by` (`publish-due.ts:146-151`). Inference: the agreed sequence was running ticks and verifying. Jon must confirm, since the prompt itself is recorded nowhere in the repo.
- "Does not widen" and "'sure' stays words" are true of the module: a question thread is skipped by the adapter (`inbox.ts:127-130`) and nothing parses the reply. They are policy for the agent, not a barrier: it has a shell, and `publishing/cli.ts:89` loads `.env` itself. And the boundary only lists six acts. qn-51a98068fb02 itself offers option A, a launch that "pushes to origin and deploys the site, so this needs your explicit word", and the live channel for that word is a mail reply. So words may already lead to a push and a deploy that makes a page public. That complicates "it cannot publish on them" (mdx:98).
Correction, for example: "That is the job of the second sentence. Nothing in the code reads it: it is an instruction to one agent, given while I am present to give it. In this release the decision itself was my mail `OK`; the sequence the session held was running the passes that apply it. Had the sequence included a decision, the session would have recorded it under my name, and the ledger could not tell that from me typing it (see below). If it mails "shall I also publish the other one?" and I answer "sure", the code does nothing with that word, and the agent's instructions tell it to go through the formal request. That rule is one I give the agent, not one the system enforces." Add one line on what falls outside the six acts.

**B2. Words "cannot" approve: stronger than the code.**
Draft: "it cannot publish on them" (mdx:98); "In my system it can't approve anything" (mdx:153); gates figure "Cannot approve, schedule, go live or spend."; figure summary "it cannot approve anything".
Correction: the mail module and adapter never turn an answer into a verb (`core/ask.ts:5`, `inbox.ts:127-130`). But an agent with a shell that reads the answer can run the verbs, and only its instructions stop it (`SKILL.md:37`, `OPERATIONS.md:150-152`). A forged answer plus a compliant agent is the real exposure, and mdx:151 and mdx:153 together imply it without saying it. Write: "no code path turns it into an approval; an agent with a shell is held back only by its instructions, which is why a forged answer is untrusted input." Figure: "No path to approve..." Content roles have no shell (`roles.ts:23`), so this applies to shell-holding sessions only.

**B3. "no path from an arriving mail to a running agent".**
Draft (mdx:208): "and no path from an arriving mail to a running agent, so a forged answer can't start work." Also mdx:153: "nothing starts an agent because mail arrived".
Wrong as worded, and mdx:204 contradicts it. A formal reply calls `moved()`, which queues the story (`inbox.ts:179-183`, `:250`); `dueResumes` and `work` resume it. A `CHANGES:` note reaches a writer agent's brief (notes pass, `CLAUDE.md:52`; `runner.ts` per brief 4.4). A draft thread needs no request id at all (`inbox.ts:253-255`, no id check). So anyone who can forge a reply in a draft thread (thread headers plus From) gets free text into an agent. That is a second injection path the security section omits.
Correction: "no path from a question's answer to a running agent". In mdx:153 likewise. Add to the security section: "A forged `CHANGES:` in a request thread is worse: it starts work, and its notes reach an agent as instructions carrying my name."

**B4. The tick is run by a scheduler, and a worker picks up with no session (your point 2).**
Draft: "a short, repeatable pass that a scheduler runs" (mdx:96); "a worker picks it up with no session involved" (mdx:204); figure "A tick reads the store"; "By now, one Short per tick" (timeline).
Records: no scheduler ran these ticks. The Shorts went public 15:44:17, 15:45:44 and 15:46:26 (ledger), 87 s and 42 s apart, against `tickMinutes: 15` (`automation.json`). `scheduled-tasks` is absent from `readiness.json`. The session wrote: "I have not run one and nothing is scheduled", and "Four resumes are queued for the work plane, which I did not run" (qn-51a98068fb02). `schedule.json` confirms 4 `due` entries, `lastWork` at 00:08:32. So on the one real release, the OK was applied only when a session ran the tick by hand, and no worker picked anything up.
Correction: mdx:96 "a pass meant to be run by a scheduler. Mine was not scheduled yet: that morning a session ran it by hand." Add a table row in "What has actually run": "A scheduler driving the tick, a worker resuming after a release: not yet". mdx:204: state as design, and note the release decision itself runs inside the tick (`tick.ts:227-229`, `inbox.ts:210`). Timeline 15:47 row: "Ticks run by hand a minute apart: all three Shorts public by 15:46".
Verified part: "no tick between 07:48 and 15:44" holds, in fact from 03:18. The new-key halt written 03:18:29 was mailed only at 15:44:22, and `notifyHalts` mails any new key on every pass (`notify.ts:151-167`), so no pass got that far. No preflight-failure mail between (a failing tick mails: `tick.ts:178-196`). uid 21 `fetchedAt` is 15:25:08 and the backup's `lastUid` is 20 (`backup-2026-11-04/README.txt`). All inference from records; there is no per-tick log.

**B5. "I sent the reply `OK` twice" (your point 2).**
Draft (mdx:85): "I sent the reply `OK` twice on November 4. One published a video. The other did nothing."
Records: three in UTC. uid 21 `OK` (date 07:48:04), uid 22 `ok` (15:28:55), uid 23 `ok` (15:31:22), then `looks good` (15:35:44) (`.automation/mail/received.json`).
Correction: "I replied `OK` three times on November 4 (UTC). One published a video. The other two did nothing." Or keep the pair: "Two of my replies that day were the same word." The figure can keep two rows if the prose says "two of them". Also 07:48 UTC is 11:48 PM on November 3 for him (quote header reads "On Tue, Nov 3"; `automation.json` timezone America/Los_Angeles), so keep "UTC" explicit.

**B6. Halts as agents asking (your points 4 and 7).**
Draft (mdx:81): "Agents that write content run without a shell, so they cannot call `ask` at all. They stop with a halt... In real use this has been the channel's main job: 20 of the first 38 mails were halts."
The count is right; the model is wrong. The 20 are 10 `awaiting-person`, 5 `preflight`, 3 `step-failed`, 2 `unexpected-edit` (subjects in both outboxes). Not one is a writing agent asking something. They come from the release loop (`release.ts:344`, `:367`), the tick's preflight (`tick.ts:178-196`), the verb-failure path (`inbox.ts:90-116`) and the tree guard. Half are the "waiting for your reply" companion to a request mail. A content agent stops (e.g. `generation.needsEvidence`, `production.ts:436`) and the runner or board writes the halt.
Correction: "A halt is the system's own structured stop: a kind, a reason and what would unblock it. A writing agent reaches me that way too. In real use halts have been the channel's main job: 20 of the first 38 mails, half of them 'this is waiting for your reply' and a quarter a failed preflight, with none yet from an agent with a question."

**B7. "What has actually run" is already stale.**
Draft (mdx:212, table): "snapshot from 2026-11-04"; "An autonomous session asking a real question | None in the records yet"; "38 sent"; "Three smoke tests".
qn-51a98068fb02 went at 16:07:32 on the same date, so the row is false on the snapshot's own date. Outbox is now 39 sent, 4 questions. It is also the first real use of the opening prompt's channel (inference: the record does not say which prompt started the session) and it used `--timeout 0`: "I am not waiting on this mail". That shows the gap of mdx:206-208 live, and the wait-in-background flow of mdx:46 has still not run for real.
Correction: either pin the snapshot "at 15:47 UTC" and add a line, or better, use it: "One real question so far, sent without waiting, 20 minutes after that snapshot." Also mdx:22 "when I walk away from a session, I type this" reads as a habit; the records show at most this one use. Re-count before publishing. It is growing while you edit.

**B8. "spending money" and "their own verb and their own request id".**
Draft (mdx:98): "Releasing, scheduling, going live, spending money and correcting something already public each keep their own verb and their own request id." Gates figure: "go live or spend".
Nothing in that list spends money. The repo's item is paid links: commercial calls to action approved with `PAID OK` (`decide.ts:77-78`, `:133-143`; `OPERATIONS.md:151`). And they do not each have a request id: release, schedule and paid links share one `rq-` (`decide.ts:34`, `:41`); by-hand go-live has none; corrections use `ar-`, topic batches `pb-` (`shared/request.ts:6`).
Correction: "Releasing, scheduling, going live, approving paid links, approving topics and correcting something already public each take their own request mail or verb." (`OPERATIONS.md:151`). Figure: "go live or approve paid links". For app-agnostic wording: "approve commercial links".

**B9. Gates figure: checks out of order.**
Figure summary: "passes six checks in order"; figure shows Id (3rd) then No run live (4th).
Code: the live-run wait comes first, then the id (`inbox.ts:184-191`, then `:192-198`). A reply with a wrong id during a live run waits rather than being ignored.
Correction: swap the two gates. Also true but undrawn: draft threads have no id gate. "Decided by a person" cannot fail by mail, since `by` comes from config (`inbox.ts:132`); a second identical OK gets no refusal mail, it is treated as a copy (`inbox.ts:235-245`).

**B10. "Every message sent and received is on disk, original included."**
Draft (mdx:40).
False for sent mail. A non-question entry keeps only metadata, with no body (live entries: `release-request` and `halt` have no `text`; `core/outbox.ts:268` "A question carries its own body"; resend re-renders, `tick.ts:87-117`). Originals exist for received only (`received/<sha12>.eml`).
Correction: "Every message is recorded on disk: the original of everything received, and for what went out its id, subject and times (a question keeps its text)."

## SHOULD-FIX

**S1. Halt mail rule (your point 7).** Draft (mdx:81): "The orchestrator mails that once per distinct problem, and again only if it comes back after going away." True for what it mails, but retryable halts are not mailed at all (`notify.ts:152`), only `retries-spent` once backoff ends (`OPERATIONS.md`, section 9 table). "Distinct" means same item, kind and exact `why` text (`notify.ts:84-85`), so a reworded reason mails again. Correction: "...mails each one a person has to act on (one that will retry by itself stays quiet until the retries run out), once per item, kind and reason, and again only if it comes back after going away."

**S2. Forged answer understated (your point 3).** Draft (mdx:153): "but a session that is live and waiting would read it." A later session reads it too, and is told to act: `SKILL.md:37` "act on any answer an earlier session left unseen"; the digest lists it. Correction: "...a session that is waiting would read it, and so would the next one that starts by listing unseen answers."

**S3. Shell path is easier than the draft says (your point 3).** Draft (mdx:151): "a local process with shell access and the publishing credentials needs no mail at all". Correct, but the credentials are not a separate hurdle: `publishing/cli.ts:89` loads `.env` when run in the repo. Per-verb secrets apply only under the runner (`steps.ts`, `VK_NO_DOTENV`). Correction: "any local process with a shell in the repo", and connect it to the prompt-carrying session (see B1).

**S4. "If anything moves".** Draft (mdx:143): "If anything moves after the mail goes out, the hash no longer matches". `generatedAt`, the evidence counts and the composed X post are "shown, not bound" (`packaging/manifest.ts:5`), though the mail shows the X post (`requests.ts`, "No social post" branch). `PAID OK` must not move it (`decide.ts:140-142`). Correction: "If any of that moves". Optionally note the social post is shown but not bound.

**S5. Lifecycle figure contradicts itself.** Figure box: "The process exiting is not a state change." The same figure draws awaiting to unattended on "timeout or process dies", and status does change (`core/ask.ts:44-45`). Correction: "The process exiting costs the question nothing." The caption is already right.

**S6. "close the laptop".** Draft (mdx:241). Closing a laptop stops the session, its background `ask` and any local tick; everything here is one machine and pid-based, and power settings are named as a person's act (`CLAUDE.md:52`). Correction: "...type the first sentence of that prompt and walk away."

**S7. "written to be copied", no license.** Draft (mdx:226). The repo is public with no LICENSE (`gh repo view`: `licenseInfo` null; none at root). A reader cannot lawfully copy it. Add one or soften. Link target exists on origin/main.

**S8. The raced reply was lost (your point 6).** Draft (mdx:184): "the guard ... reverted the change, and the run halted." Inference: the reply's effect was also lost. uid 16 is `applied:draft-changes` at 20:11:56 in `inbox.json`, yet no `changes-requested` event outside the tariffs draft exists in any ledger (4 applied, 3 events). So it was marked handled with its notes gone, which is a stronger lesson. Jon to confirm. Also a second `unexpected-edit` was mailed 21:17:19, five minutes after fix 523a46c (21:12:23); cause not established and no handled reply is near it. "Now waits" is still right by code and test (`inbox.ts:184-191`, `tests/automation/inbox.test.ts:304`).

**S9. Hand-run caveat is missing from the caption.** Draft: "The eight-hour gap came from nothing polling, not from email". 15:25 to 15:44 had polling, by `ask`. Correction: "from no pass of the control loop running". See B4.

## NIT

- mdx:87 "One morning's real mail": it spans 7:18 PM to 7:47 AM his time. "Twelve hours of real mail, in UTC."
- mdx:200 "Twelve seconds after applying my approval": inbox record 15:44:10.0, notice 15:44:22.9; `decided` is 15:44:06.75. The figure shows :06 and :22, so a reader computes 16. "Seconds after". Worth adding that it fired at all because no tick had seen that 03:18 halt, so its first mail came after the decision.
- mdx:176 "Now every mail opens with a guide": questions deliberately have none (`notify.ts:50`).
- mdx:176 "without telling me": two outgoing `Re: [CoR] blocked...` replies exist at 19:40 and 21:25, not from the adapter (it sends nothing on ignore, `inbox.ts:144-147`). Which replies were to status notices is inference from uids 15, 18, 20; bodies are not retained. Jon knows.
- mdx:184 "A reply on an item with a live run": release and draft threads only (`inbox.ts:184-188`); correction and batch replies do not wait.
- mdx:198 "only replies are matched, and a new thread from me is ignored": a new mail naming a `qn-` id in subject or own text does match (`core/thread.ts:88-96`). Otherwise it is recorded, ignored by the adapter (`inbox.ts:156-158`) and listed by `questions` (`core/received.ts:177`, `cli.ts:149`). "A new thread from me that names no question is recorded and otherwise ignored."
- mdx:198 "the same day": true in his time zone (first `CHANGES:` 08:54 PST, `ask` 4ba63b9 at 22:11 PST, 2026-11-03), false in the UTC the rest of the post uses (16:54 on the 3rd, 06:11 on the 4th). Causation is not in the plan; his to assert.
- mdx:134 "Only the first line of my own text counts", then a later line can veto it, and `PAID OK` and notes live on later lines (`replies.ts`). "The first line of my own text decides the verdict."
- mdx:46-52 "in the real output format": real line is `ASKED <id> <message-id> <to>` (`cli.ts:110`). "Trimmed" covers it.
- Table "Three smoke tests" under "through `ask`": two via `ask`, one via `mail test --await-reply`.
- Lifecycle "any later fetch (marked late)": a reply recorded before `until` after the process died is not late (`core/ask.ts:36`).
- mdx:159 and pipeline figure "One received store" feeding `ask` and `questions`: those read `answers` on the outbox entry; only the request inbox reads `received`. "the store" could be "those records".
- mdx:151 "through a forward": the rq- id survives any forward, the Message-ID only if the forward carries the headers. Still needed for gate 2.
- Optional colour: at 16:07 the release was not finished: launch blocked, description links return 404, `validate` red until launch (qn-51a98068fb02). "One published a video" stays true.

## Volatile phrasing (your point 8)

- "That is still unfixed." (mdx:196), "This one is open too." (mdx:200): date them, "as of this writing".
- "None in the records yet" (see B7), "Three smoke tests".
- The snapshot needs a time, not a date.
- mdx:226 link to `tree/main/...core` breaks on extraction: pin a commit. Note 9f18ed7 is local only (4 ahead of origin).
- "about 1,300" (now 1,323: 9f18ed7 added 21 to `thread.ts`) and "at least 2,000" are safe and undated; fine with "at the time of writing".
- "The comment in the code calls...", "The core's own README calls...": quotes are exact today; fine if anchored to the snapshot.
- "Whether a background `ask` survives ... is not something I have verified": still true (16:07 used `--timeout 0`).

## Sibling

evidence-belongs-to-the-claim does not discuss mail. No fact told differently (agents without a shell, public repo).

## Verified correct

mdx:66 and lifecycle states and transitions apart from the above (`core/ask.ts:32-46`, `received.ts:141-144`); no `--to` (`cli.ts:84`); channel policy (`OPERATIONS.md:179-184`); subject and reply-tail text (`requests.ts:210-221`, outbox); guide text (`notify.ts:42`, `:45`); stoplist and quoted comment (`replies.ts`); `automated:` refusals, with the draft-agent exception being non-approval (`publish.ts:902`, `:1062`, `decide.ts:70`). Security: From-only check, DKIM, SPF and DMARC present on real mail and read nowhere in `src/`, "a weak check" (`core/README.md:41`), 12 hex digits so 48 bits, HMAC never recomputed so "signs nothing" holds (`shared/request.ts:8-12`), blind spoofer fails, forged answer needs only the `qn-` id plus From (`thread.ts:88-96`). Timeline times 03:18, 07:48, 15:25, 15:28, 15:44:06, :17, :22, all Shorts public by 15:47; 19 minutes. Counts: 38 sent (at 15:47), 24 received (6 not from him), 20 halts, no resends, about 38 hours, module under a day old. Lock: 8 processes, 100 of 100 and 95 of 100, 0 of 100 on the others, Windows 10, NTFS, Node 24, "evidence, not proof", cause not investigated, dead pid only (`core/README.md:54-64`), design with "a short proof" (plan Revision 21). Three dependencies; boundary test (`tests/boundaries.test.ts:48`, `boundaries.json:174`); never extracted. Outbox before send, at least once, one reader, write order, pipeline figure. The five wrapped notes and the two task-prompt replies (n=5, 6, 10). Stale notice cause and still-open status (the session lists it too).
