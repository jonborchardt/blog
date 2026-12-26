# Domain brief: the-music-video-is-computed-from-the-song

Investigation run read-only inside the strudel-bench repository on 2026-12-21, at commit `d3e739b`. Marks: **[read]** the
source or commit text was read, **[ran]** a command was run and its output is quoted. Code wins over docs; one doc
staleness is noted below.

## The story

A song's visual is a deterministic function of the song. Each "world" is one file with three functions and no clock or
randomness of its own, so one piece of code draws the live stage in the editor, the wall of every world on the listen
page, a 1080p video export that is never a screen recording, and stills for an agent that has no screen. The surprise is
at the end: a world can be deterministic and correct to the step and still not look synced, because the eye needs each
onset to do one large thing every time.

## Verified facts

### The score

- `lib/visual.mjs` `composeVisual(ir, { onsets, policy })` returns plain data [read]:
  `{ seed, mood, world, odds, features, palette, cps, total, meter, key, cast, sections, peak, climax, composition?, theme? }`.
- Every aesthetic table lives in `lib/visual.json` (policy as data) [read].
- The cast: each part gets a slot in the world. Kinds map to slots in `lib/visual.json` `kinds` [ran]:
  drums impulse, bass ground, melody line or counter, pad field, fx transition, perc grain, sample impulse, raw grain
  (grain is the fallback for every kind). Drum voices carry a role: `bd` pulse, `sd` impact, `hh` grain.
- `npm run check -- songs/neon.strudel` prints [ran, 2026-12-21]:
  `visual: rave (happy, cool) · overlay: rave + tunnel · odds tunnel 9%, outrun 9%, faces 8% · drums → impulse (bd pulse, sd impact, hh grain, oh grain, cp impact) · bass → ground · pad → field · fx → transition · melody → line · perc → grain · sample → impulse · melody2 → line · peak drop2; climax drop`

### The contract

- `web/visual/host.mjs` header [read]: "A world is { name, init(score, rng, size) -> state, step(state, dt, events, clock), draw(state, ctx, w, h) }." and "State is plain data and randomness comes only from the injected rng (or a generator kept in the state), so the same score and stream give the same state."
- `web/visual/kit.mjs` header [read]: "a seeded generator that lives inside a world's state (step() gets no rng: the state must hold everything, so an offline render replays it exactly)" and "Units are the canvas height, never pixels, so a 320-wide stage and a 1080p export agree."
- `host.mjs` [read]: `STEP = 1 / 60` ("the simulation's fixed step, live and offline alike"), `MAX_CATCHUP = 0.5`.
  `createPerformance(world, score, size)` queues events and `advance(now, cycle)` replays the fixed steps since the last call, handing each step the events whose audio time has passed and the clock at that step.
- An event carries [read]: `t` (audio time), `cycle`, `dur`, `layer` (the part), `kind`, `voice`, `role`, `note`, `gain`, `velocity`, `pan`, `cutoff`, `room`.
- The clock carries [read]: `section`, `index`, `bar`, `barPhase`, `beat`, `beatPhase`, `beats`, `energy`, `riser`, `dropout`, `boundary`.
- The first world is tunnel, committed 2026-09-19 22:16 local, "stage: tunnel, the first world" [ran]. `tunnel.mjs` is 175 lines [ran].
- Tunnel's `step`, the event loop, lines 85 to 107 [read]: a kick (`impulse` slot, `pulse` role) pushes a ring `KICK_BEATS = 1.5` beats out so it arrives on the grid; a snare (`impact`) dents the wall and shoves the camera sideways using `rand(s)`; a bass note sets the radius (`lerp(1.3, 0.8, (e.note - 24) / 36)`, low is wide).
- 28 worlds are registered in `web/visual/stage.mjs` `WORLDS` and 28 rows are in `lib/visual.json` `worlds` [ran].
- "One file" has exceptions [read]: crawl keeps five modules in `web/visual/crawl/`; `coder2` is a configuration of `coder`; `familywheel` imports from `family`; six worlds draw their people through limner.

### Determinism

- 35 files match `test/visual-*.test.mjs` [ran].
- `test/visual-tunnel.test.mjs` [read]: `forbid(Math, 'random')`, `forbid(Date, 'now')`, `forbid(performance, 'now')` each replace the function with one that throws "<key> called inside the world"; then the world is run and drawn on a Proxy stub context that counts calls. A second test: "the same score and stream give the same state; another seed gives another" compares `JSON.stringify` of two runs (equal), a run with seed 4 (not equal), and round-trips the state through JSON ("plain data: no functions, no NaN, no Infinity").
- Limit: the tests pin state, not pixels. No test compares a live frame with an exported frame.

### Export

- `web/visual/export.mjs` [read]: `FPS = 30, WIDTH = 1920, HEIGHT = 1080`, `LEAD = 1.5, TAIL = 3`. Header: "the world run offline, frame by frame, from the same score, stream and fixed step as the live stage, never a recording of the page."
- Commit `676d4c9`, 2026-09-19 23:44 [read]: "Never a recording of the page: the fixed step, the deterministic worlds and the score make the offline run the live one." "Verified headless: demo.mp4, H.264 high + Opus, 1920x1080, 44.5 s, no errors."
- Commit `7770db6`, 2026-09-20 00:26 [read]: "A 15-minute 1080p song failed to allocate its in-memory buffer at 90%." The fix streams the file out as it is muxed (a save dialog stream in the browser; 8 MB chunks to the local server for the command-line job, placed by byte offset because the muxer seeks back to patch sizes).
- The MP4 is H.264 with Opus because the browser on the development machine encodes no AAC [read, repo instructions].
- So: first world 22:16, export 23:44, streaming export 00:26, one evening.

### Two worlds in one frame

- `web/visual/director.mjs` [read]: the director is itself a world (`{ name, init, step, draw }`), runs two children, steps both every step, draws the second over the base at its breath. `BREATH = 8` bars; `PEAK = [0.45, 0.95]` by section energy; the breath is computed from the song's own cycle, so live and offline agree.
- `visual: { composition: 'overlay', worlds: ['orrery', 'sediment'], every: 16 }` in a song header names both; `composition: 'single'` is the bare world. The default with nothing written is `overlay` [ran].
- Removed forms, both 2026-09-20 [read]: the mosaic at 15:42 ("The tiled mosaic read as a dashboard, not a performance"), the round portal at 16:06. Repo instructions: "the next way to combine worlds is still to be found."

### Which world a song gets

- A song header pins it: `visual: 'rave'`, `visual: { world: 'train', composition: 'single' }` [ran: 23 songs carry a `visual` header].
- Unwritten, `worldOdds` scores every world from the song's features through a softmax and `worldFor` draws by the song's seed [read]. Top odds today are around 9% (neon: "tunnel 9%, outrun 9%, faces 8%") [ran], so it is close to a seeded lottery.
- Limit: adding a world changes what an unpinned song draws. Commit `fe46751` pinned the last four released songs that relied on the draw.

### Visible sync (the closing section)

- crawl: "a 1993 demon shooter that the song is playing" [read, `lib/visual.json`]. Committed 2026-11-23 as "added doom... but not using, not good enought yet" [ran]. It is registered and no song pins it.
- The author's two corrections in that session, cleaned of typos: "it looks like doom, but as a viz it sucks. It's just not synced enough" and then "I don't think it's a timing thing, I think it's that you just cannot see what is syncopated."
- The measure was a scratch script (about 40 lines) that no longer exists. Its header: "can you SEE the beat: how much of the picture changes in the frames right after each kind of onset, against how much it changes the rest of the time. Frames at 30 a second ... 1.0x means the onset is invisible." **The numbers survive only in that session's tool output**, which was re-read for this brief:

  | Step | Song | Mean change per frame | kick | snare | hat | bass | melody |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | Before | neon, 20 to 70 s | 21.39 | 1.26x | 1.13x | 1.04x | 1.13x | 1.14x |
  | After the rhythm-first rewrite | neon | 26.38 | 1.52x | 1.66x | 1.16x | 1.30x | 1.27x |
  | After the second round of notes | neon | 31.44 | 1.39x | 1.28x | 1.07x | 1.16x | 1.07x |

  Onsets counted on neon: 119 kicks, 88 snares, 401 hats, 196 bass, 147 melody.
- Caveats that must stay: one world, two songs, one evening; the ratio's denominator is the average frame change, so a busier scene lowers every ratio (the mean rose from 21.39 to 31.44); the measure went up and the world still was not good enough, so it is necessary, not sufficient.
- What survives in the repo [read]: `web/visual/crawl.mjs` header, "every kick is a shot and a dash, every snare destroys something, every hat is a step for everything alive, every melody note is something thrown at the walker ... Each is large and happens every time, because a mapping that is small or only sometimes true cannot be seen."
- `.claude/skills/world/SKILL.md`, "Sync that reads" [read]: "One large thing per onset, every time. A small or only-sometimes mapping does not register." "The effect needs a visible cause already in the scene." "One instrument, one actor." "Do not lurch the camera's position on a hit." Last line of the skill: "Say what you rendered and looked at, and what you could not judge: you cannot hear the song."
- `npm run world -- songs/x.strudel <world> frames|flicker|profile <seconds>` [ran]: runs a song through a world offline in a headless page and writes PNGs at chosen song seconds, a flicker map (red where pixels change and change straight back), or draw timings. A two-frame run took 12 seconds.

## Doc staleness

- The repo instructions say the listen page mounts "25 today" worlds; the code registers 28.
- The standing YouTube description line "the world it plays in is chosen from the song's own musical features" is false for a song that pins its world, which is now every released song. Do not repeat it.

## The worlds (name, one line from `lib/visual.json`, shortened)

tunnel, ink, sediment, signal, swarm, orrery, loom, growth, rave, combo, train, parlor, outrun, cabaret, dish, faces,
tableau, undead, coder, coder2, family, familywheel, wallpaper, caseboard, crawl, kookoo, accretion, permafrost. The
post's catalog table carries the one-line descriptions.

## Validation pass, 2026-12-21 (repository at `1b52e54`)

The finished draft was checked claim by claim against the repository. Confirmed as written: 28 worlds and the
catalog's order and descriptions, the contract and the tunnel excerpt, the export constants and commit times, the
director, the two `visual:` lines (both exist verbatim in song files), 14 of 23 songs with a `visual` header saying
`composition: 'single'`, six worlds importing limner, the listen page URL form, and the flux table. Corrected:

- `forbid` is not literally in every test file: 16 define it inline, 17 import the identical helper from
  `test/_visual.mjs`, and the export and host tests don't use it. All 28 worlds have a test that forbids the three
  calls. The post now says every world's test "runs" the helper.
- "Human eyes judge the look." is in the header of 11 test files, tunnel's among them, not all. The post now names
  tunnel's.
- The export and `npm run world` both run in a headless browser page (`OffscreenCanvas`, `VideoEncoder`; headless
  Chromium). Only the tests run a world in plain Node. "No page" became "no window" in the prose, the figure and its
  summary.
- The export emits 30 frames a second, and the simulation still advances in 1/60 s steps (two per frame). "Steps it at
  exactly 30 frames a second" was reworded.
- The round portal was removed 24 minutes 55 seconds after the mosaic: "25 minutes", not 24.
- neon is now pinned (`rave` with `tunnel` over it, commit `4b3d291`). The checker still prints
  `odds tunnel 9%, outrun 9%, faces 8%` for it, but the odds no longer decide its world; the sentence now says the
  odds are what the checker prints.
- The crawl commit subject is "added doom... but not using, not good enought yet". The post no longer puts a
  corrected spelling in quotation marks.

Left for the author (they change a claim). The first three were applied on 2026-12-22 (the draw now
names the runner-up breathing over it, a world "asks which job a part has before it asks which
instrument it is", and the eight bars are "by default"), and the exceptions sentence now also says
one world borrows most of another:

- A song that says nothing gets two worlds, not one: the default composition is `overlay`, the drawn world with the
  next best by odds breathing over it.
- "A world never asks which instrument a sound is" is stronger than the code: tunnel falls back to the event's kind
  for parts outside the cast, and crawl reads `e.kind`.
- With `every: 16` or `every: 32` the second world visits once per that many bars, not every eight.
- The world skill's "Sync that reads" list has a fifth bullet (seek behavior) the post leaves out, and the third is cut to its
  first sentence.
- `familywheel` imports most of its logic from `family`, an exception to "one file" the post doesn't list.
- The bare-string form `visual: 'rave'` listed above is no longer used by any song.

## Visuals proposed

1. **One world, three drivers** (pictorial): song file to score plus event stream; the world file with init, step, draw
   in the middle; three things that turn the same crank: the live page (audio clock, fixed 1/60 step), the export
   (30 frames a second, offline), and `npm run world` (chosen seconds, PNGs). Nothing in the world knows which.
2. **Stills of the worlds** (contact sheet), rendered with `npm run world`, each from a song that pins that world where
   one does. Reproduce: `npm run world -- songs/<song>.strudel <world> frames <seconds> --size 960x540 --out <dir>`.
3. **Flux before and after** (chart with a data table): the three rows above, five onset kinds, 1.0x baseline marked.
4. A crawl still, same command with `crawl` and `songs/neon.strudel`.
5. One released video as the opener (machine, in tunnel), since the code excerpt is tunnel's `step`.
