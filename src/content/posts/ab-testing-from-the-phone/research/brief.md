# Brief: A/B testing from the phone

Source: the authority repo's A/B ledger (`AB.md`), its `CLAUDE.md` A/B section, the page's
`variant()` / vote code, and its git history. Author direction: write about the pattern, its pros
and cons and findings; do not name the app or link its code.

## The story

A coding agent builds an Android app; the human only judges. Product decisions that no test can
settle ("does this feel right in the hand") become one-at-a-time A/B tests the human runs on the
installed app, on their own phone, and votes on with a long-press. The agent does everything that
is not judgement: builds both variants, installs, announces the test, reads the vote, deletes the
loser, records the verdict, moves to the next row.

It is not A/B testing in the statistical sense (one user, no randomisation, no sample size). It is
a paired preference test with a single expert judge, run at the speed of an install.

## Mechanism (verified in code)

- **Ledger**: a markdown table of ~100 ideas ranked by value per line of code. Each row names A and
  B before anything is built. Status column: testing / A / B (with a note on what actually
  shipped) / skipped. Exactly one row under test.
- **Switch**: one `AB` const names the live test; `variant()` returns 'a' or 'b' and is read
  wherever the two differ. `AB = null` pauses testing (row hidden, variant is 'a').
- **On-phone UI**: a row under the main buttons shows "A: ..." and "B: ...". Tap flips the variant
  (kept in local storage). Long-press (600 ms) on one is the vote: logs the same line as typing
  `b`, buzzes 30 ms, status line says "voted B for A/B n".
- **New-test signal**: the phone buzzes (400 ms) on launch when it sees a test id it has not seen,
  and logs "new A/B test n: name".
- **Channel**: everything the page logs lands in a file on the phone. Human to agent: typed lines
  (`you: ...`) the agent polls every 20 to 30 s. Agent to human: a broadcast intent shows a
  `claude: ...` line in the app's log tab at once. No server, chat app or account. A file inbox
  the other way failed (the debug shell may read app files, not create them).
- **Lock-in**: the agent deletes the losing code and the branch, fills the status column, puts the
  next idea in `AB`, reinstalls, says what the new test is. Never starts test N+1 before verdict N.

## Findings (counted from the ledger, two days, 22 and 23 Oct 2026)

Ledger order of decided rows (row: outcome):
1 A; 2-4 dropped (depended on 1); 5 B; 6 B reshaped; 7 skipped (moot after 6's confirm);
8 B; 9 B reshaped; 10 B reshaped; 11 B; 12 B merged into 11; 13 B moved into an edit panel;
14 skipped (13 covers it); 16 B; 18 B; 19 B; 21 B; 22 B; 23 skipped (depended on 1);
24 A; 25 A; 26 A; 27 B; 29 B; 30 skipped (infeasible: an install relaunches the app and loses
state); 31 B; 39 B; 40 A (tested together with 41); 41 A; 42 B (covers 99); 44 A; 45 A
(testing paused after this); 99 B (with 42); final: the transcription engine rewrite, B.

Tally: B 20, A 8, skipped 4, dropped 3 (35 rows touched). Of 28 voted rows, 8 went to A.

What the numbers say:
- **A often means "nothing"**: in most rows A is "no feature" (a dash). Every A win is a feature not
  shipped: beat flash, record-length setting, auto-stop on silence, headphone overdub, master and
  per-track volume, count-in. A quarter of voted ideas died after being built and held.
- **Losers cascade**: count-in losing retired three dependent ideas without building them, and later
  a fourth (haptic count-in).
- **Winners mutate**: many B wins shipped as "B with a twist" because the human typed a sentence
  beside the vote (re-record became a mic button not a long-press, plus a confirm on delete, which
  in turn made "undo remove" moot; copy and share moved into the pattern box's corner).
- **Tests merge**: piano-roll drawn on the waveform strip; tempo box placed in an edit panel; "big
  recording indicator" absorbed "elapsed bars".
- **The vote gesture came out of the loop**: typing `b` on a phone keyboard was the slowest step,
  so voting moved onto the buttons already under the thumb.
- **Big changes go through it too**: a rewritten transcription engine (new onset picker, grid,
  trained drum classifier) was the last test, judged by ear on real takes after the offline
  metrics said it was better.
- **Testing paused** after the volume rows: the human stopped, the switch went to null, the app ran
  with no test row.

## Cons / limits (from the record)

- n = 1, no blinding: the human knows which is B and that the agent built it. Novelty and
  sunk-cost bias favour B (20 of 28).
- One test at a time is slow for a long ledger, but two live tests make every verdict ambiguous.
  The one exception (two headphone rows tested together) was deliberate because one needed the
  other.
- Some ideas cannot be tested on the phone at all (row 30: the install itself destroys the state
  the feature needs).
- The agent builds every B in full, including the 8 that are thrown away.
- The human must be reachable; the agent polls or schedules a check for when the human said they'd
  be back.
- Environment gotchas: a broadcast keeps only the first word unless quoted for the device shell; an
  app launched with the screen off is backgrounded and has no network (looks like a bug, is not);
  wireless debugging's port changes every boot.

## Proposed visuals

1. Loop diagram (pictorial): laptop side (agent: build A and B, install, announce; read vote,
   delete loser, record, next row) and phone side (human: tap A/B, use it, long-press winner). The
   channel between them: a log file one way, a broadcast the other.
2. Ledger outcome strip: the 35 touched rows in ledger order as cells coloured B won / A won /
   skipped / dropped, with the tally. Semantics above.
