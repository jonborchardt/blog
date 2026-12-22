# Domain brief: text to speech as an instrument

Investigated read-only in the strudel-bench repository on 2026-12-21 (head `d3e739b`). Where the
repo's docs and its code disagree, the code is what is reported. Marks: **[ran]** computed from
files, **[read]** read in source or a commit, **[local]** from the design spec under `docs/`, which
is gitignored (quote its numbers, do not link it).

## Story

A generated voice is one more part. `npm run say` turns a line of text into a wav and a list of word
times in a pack of the song's own; the song plays a region of that wav on a `raw` part, at the speed
it was recorded, on whatever step it likes; and from there it is leveled, placed and filtered like a
bass or a trumpet. Three things make that hold: the committed wav is the asset (the service does not
return the same audio twice), the grid decides only when a region starts (never how fast it plays),
and most "pronunciation" fixes are fixes to text or to region ends, not to audio.

The rule above all of it is the borrowed sounds' rule, verbatim from the strudel skill: "the song is
written first, the voice is one line over it, and with the voice muted the song still stands."

## Scale [ran]

From each pack's `speech.json` under `samples/user/`:

| Pack | Song | Clips | Characters | Seconds | Voices |
| --- | --- | --- | --- | --- | --- |
| `say-speech` | say (hidden worked example) | 1 | 35 | 2.3 | one |
| `levels-of-hell-speech` | levels-of-hell | 65 | 2,113 | 158.6 | one, style serious |
| `door-speech` | someone-at-your-door | 33 | 704 | 83.4 | six, style whispering |
| `tongues-speech` | tongues | 14 | 1,024 | 147.7 | six |
| `eleven-forty-two-speech` | eleven-forty-two | 11 | 232 | 20.8 | one |
| `world-behind-the-image-speech` | world-behind-the-image | 104 | 2,033 | 211.5 | four |
| `next-thing-speech` | the-next-thing | 131 | 2,247 | 264.6 | four |
| Total | | 359 | 8,388 | 889 (14.8 min) | |

Six songs plus one worked example. These counts grow; hedge them.

## How a line is made [read]

```
npm run say -- "hold the line a little while longer" --pack say-speech --name holdline --cps .4 --words
```

Writes `samples/user/<pack>/<name>.wav`, the definitions in `pack.json`, the record in `speech.json`
(text, voice, parameters, SSML, the word times, seconds, chars, the wav's sha256, when made) and the
clip's measurements in `meta.json`, and prints the regions ready to paste. `--dry` prints the SSML
and the cost without sending.

`utter/` is the text-to-speech package: one utterance in, a 48 kHz mono wav and the time of every
word out, through Azure AI Speech. It knows nothing about songs, packs or bars; `scripts/say.mjs` is
the single file that crosses into it.

`holdline` word times (seconds): hold 0.1 to 0.2875, the 0.2875 to 0.375, line 0.375 to 0.825,
a 0.9375 to 0.975, little 0.975 to 1.25, while 1.2625 to 1.45, longer 1.45 to 1.9875; file 2.3 s.

### The wav is the asset

- `utter/CLAUDE.md`: "The cache reproduces itself; Azure does not reproduce Azure. The same text
  synthesized twice can differ (it did, during this package's own development: 2.05 s and 2.30 s
  for one line). Whoever keeps the wav has the asset." The committed clip is 2.3 s [ran]; the 2.05 s
  reading is in the spec [local]. One observation on one line: it shows the audio can differ, not
  how often.
- `scripts/say.mjs` header: text, voice and SSML parameters are the synthesis (changing them under
  an existing name needs `--replace`; `--fresh` asks again). `--cps`, `--bars`, `--words` and the
  padding are musical configuration: "changing them rewrites the definitions from the recorded word
  times, with no synthesis and no new wav."
- Two clips in levels-of-hell were edited by hand after synthesis and say so in `speech.json`
  [ran]: `l12c` "silences between words closed to 30 ms by hand after synthesis"; `l15f` "the last
  word replaced by the same word from a reading of the same sentence at rate -25%, joined in the
  pause before it".

### Stopping a synthesis (one sentence in the post at most)

Each synthesis runs in a child process that is killed on a timeout. `utter/CLAUDE.md`, measured
2026-11-11 on SDK 1.53 and Node 24: closing the synthesizer 300 ms into a live synthesis, "the speak
callback still fired after the close, and the close's own callback came 2.3 s later"; against an
unroutable route "the socket was still open 5 s after the close and the close's callback arrived
only when the OS gave up, 18 s later." Only the child holds the key. No test touches the network.

## How a line is placed [read]

A `raw` part hit that carries only `s`, `begin` and `end` plays that region at speed 1, wherever the
hit lands. The grid decides when it starts; nothing stretches time.

`songs/say.strudel` (the worked example), both uses at the recorded pitch:

```js
// 0 hold, 1 the, 2 line, 3 a, 4 little, 5 while, 6 longer
const W = [[0.03913, 0.125], [0.125, 0.16304], [0.16304, 0.36739], [0.40326, 0.42391], [0.42391, 0.54891], [0.54457, 0.63043], [0.63043, 0.87283]];
const w = (i) => s('holdline').begin(W[i][0]).end(W[i][1]);
// verse: the whole phrase, first word to last, once every four bars
raw: { level: .9, pattern: s('holdline').begin(0.04348).end(0.86413).slow(4) },
// drop: sixteen steps a bar: longer . . . hold . hold . line . . . while . the .
raw: { level: .9, position: .3, pattern: seq(w(6), R, R, R, w(0), R, w(0), R, w(2), R, R, R, w(5), R, w(1), R) },
```

Word regions are Azure's own offset and duration, padded 10 ms before and 20 ms after, never across
a neighbor (`PAD` in `scripts/say.mjs`). Measured on renders [local]: each rendered word
cross-correlates 0.9998 to 1.0000 with the same region of the source wav, and "every hit lands 4.0
ms after its grid time, and so does a TR-909 kick on step 0 in the same section". The committed
`CLAUDE.md` says the same without numbers: "the rendered word matches the source waveform, and lands
with the kit."

Words inside a phrase are connected speech; for words meant to be lifted out, the line is written
with pauses (`hold [120ms] the [120ms] line`).

The other route is a `sample` part, which resamples its region to last exactly its bars, so the
pitch moves with the tempo. No finished song uses it for speech.

Per-song placement helpers (each song writes its own, a few lines):

- `songs/eleven-forty-two.strudel`: `at(clip, n, bar, step)` plays a clip once in an n-bar section,
  on a sixteenth of one bar. `raw2: { level: 1, pattern: stack(at(eleven, 16, 4, 4), at(light, 16, 12, 4)) }`.
- `songs/levels-of-hell.strudel`: `voice(bars, [clip, beat], ...)`, beats counted from the section's
  start, halves allowed. Header: "each placed by hand on a beat, so no two pauses are the same
  length. \"Level n.\" always falls on beat one." Section `level1` (6 bars, 60 bpm, one beat is one
  second): `voice(6, ['l1', 0], ['l1a', 4], ['l1b', 9], ['l1c', 12.5])`. Spoken spans within each
  clip [ran]: l1 "Level one." 0.09 to 0.80 s; l1a "The coffee is always a little too cold." 0.10 to
  2.41 s; l1b "Not enough to send it back." 0.08 to 1.54 s; l1c "Just enough to notice." 0.09 to
  1.28 s.
- `songs/the-next-thing.strudel`: a cue list per section, `[beat, clip]` pairs turned into bars of
  eighths by a `track` function.

## How a line is mixed [read]

Step 6 of the skill: "Mix it like any part: `npm run measure` for its level under the mix, then
`level`, `position`, `space`."

- Clips come back at uneven loudness. `meta.json` records each clip's rms; eleven-forty-two carries a
  gain per clip ("each one's gain to -16.4 dB rms, from the pack's meta.json"), levels-of-hell a
  table `G` to the median clip.
- `songs/someone-at-your-door.strudel` has four chains for its voices:

```js
// the narrator dry and centred; the echo far and delayed; the low-right one plain; the distant one band-limited, wandering
const A = (p) => s(p).hpf(110);
const B = (p) => (typeof p === 'string' ? s(p) : p).hpf(300).lpf(3500).delay(.3).delaytime(.643).delayfeedback(.25).room(.4).size(3);
const C = (p) => s(p).hpf(150).lpf(3500).room(.25).size(2);
const D = (p) => (typeof p === 'string' ? s(p) : p).hpf(400).lpf(3200).room(.45).size(3).pan(sine.slow(8).range(.15, .85));
```

  and its header: "A whisper's peaks sit ~19 dB over its body, so the voices sit low." The narrator
  part is `{ level: .78 }`, the echoes `{ level: .45 }`.
- eleven-forty-two has `tape = (p) => p.lpf(1700).hpf(350)` for "a piece of recorded audio".

## Fixes that were text or regions (world-behind-the-image, one evening) [read]

- Commit `7d50d3b`: "every spoken clip keeps 150 ms after its last word (Azure's word end cut final
  consonants: 'scene' read as 'sea')". Only region ends in the song file moved, for example
  `npicture: [0.02041, 0.66837, ...]` to `[0.02041, 0.72959, ...]`. No wav changed.
- Commit `7bf095d`: "'4 billion parameters' read from the numeral, so it is four and not for". The
  text went from "Four billion parameters." to "4 billion parameters."; this one is a new synthesis
  (the wav changed), and the old reading is in history.
- Inline pauses are text too: `[250ms]` inside a line.

## Limits

- The 150 ms tail lives in one song file. The tool's default tail is still 20 ms.
- Singing is not built: "words are not syllables, and `--pitch` nudges the voice, it does not set a
  note." tongues chants anyway: each syllable is cut at a measured onset, sped to the nearest tone
  of C minor pentatonic, and "moved early by its consonant so the vowel, not the breath before it,
  lands on the step" (`songs/tongues.strudel`).
- Nothing aligns syllables to beats inside a phrase: a line is placed by its first word and the rest
  is the reader's own rhythm.
- The stop measurements are on one SDK and Node version with a dead route standing in for a stall.

## Visuals

1. **A file cut at its words, and one bar that reorders them.** The waveform of `holdline.wav`
   (peak envelope, 20 ms bins), the seven word regions under it at the times above, and the drop's
   sixteen steps with longer, hold, hold, line, while, the on steps 1, 5, 7, 9, 13, 15. "a" and
   "little" are unused.
2. **Four lines placed by hand.** The `level1` timeline: 24 beats, the four spoken spans starting at
   beats 0, 4, 9 and 12.5, bars 5 and 6 with no voice.

## Audio (all rendered or converted on 2026-12-21)

Rendered with `npm run headless` and `npm run snippets` (manifest in `audio/clips.json`):

| Clip | Source |
| --- | --- |
| `say-verse` | say.strudel, section verse, 4 bars |
| `say-drop` | say.strudel, section drop, 4 bars |
| `eleven-sparse` | eleven-forty-two.strudel, section sparse, first 6 bars |
| `hell-level1` | levels-of-hell.strudel, section level1, first 5 bars |
| `door` | someone-at-your-door.strudel, section door, first 4 bars, stereo |

Converted straight from committed wavs with `scripts/mp3.mjs`: `holdline` (the clip as synthesized),
`four-numeral` (`qfour.wav` at head) and `four-word` (`qfour.wav` at `7bf095d^`).

## Validation pass, 2026-12-21 (head `1b52e54`, clean tree)

The expert re-read the finished draft against the repository. Everything not listed here was
confirmed as written.

Corrected in the post:

- **Correlation 0.9998 to 1.0000 and "4.0 ms after grid time, like a 909 kick"**: no committed file
  or test carries these figures (they are from the uncommitted spec), and the committed worked
  example uses a LinnDrum kit, not a 909. The post now says only what the committed `CLAUDE.md`
  says: "the rendered word matches the source waveform, and lands with the kit." An offline
  re-check of an old local render gave correlations of 0.9996 to 1.0000 and a 4.00 ms lag on all
  six drop hits, so the claim is sound; the exact numbers stay out until something committed
  reproduces them.
- **2.05 s and 2.30 s** are in the committed `utter/CLAUDE.md`. "The next time" was not supported
  (the 2.05 s clip was never committed), so it reads "another time".
- **The 18 s close callback** is in the committed `utter/CLAUDE.md`: one measurement, SDK 1.53 on
  Node 24, and 18 s is the OS giving up, not a property of the SDK.
- **Padding, re-checked in code**: `PAD = { lead: 10, tail: 20 }` in `scripts/say.mjs` applies to
  per-word regions only (flags `--pad-lead`, `--pad-tail`). The whole-phrase region `say` writes
  runs from the first word's start to the last word's end with no padding. The 150 ms tail is
  still in one song file only (all 104 regions of world-behind-the-image); no other song and not
  the tool has it.
- **`W` is printed on every `say` run**; `--words` only adds the `<name>-words` definition.
- **`--dry`** prints an estimate of the cost (list price), not a quote.
- **someone-at-your-door defines four chains and uses three**: `C` is defined and never called.
  The first four bars of section `door` use `A`, `B` and `D`.
- **Gain per clip is per song and hand-written**, not a tool feature: eleven-forty-two from the
  pack's `meta.json`, world-behind-the-image to an even -16 dB rms, levels-of-hell a table for 19
  clips from the rms of their voiced blocks, tongues per syllable. the-next-thing sets gain per
  voice; someone-at-your-door has none.
- **Muted-song rule**: stated in the skill and `CLAUDE.md` as the rule, and kept explicitly by
  eleven-forty-two and the worked example. tongues breaks it on purpose ("Mute the voices and
  little is left: that is the point of this one"), so the post states the rule without claiming
  every song keeps it.
- **tongues**: not every syllable is retuned from the table (the four call phrases stay as spoken,
  and a token can carry a written note). No voice speaks a line in it, so the opening says six
  songs "have a voice in them", not "talk".
- **Bars 5 and 6 of `level1`** have no voice, but they carry upright bass, left-hand shells and the
  kit as well as the piano's answer. The figure summary and the clip label no longer say "only the
  piano" or "voice and piano".

Left for the author:

- The "scene" story continues past `7d50d3b`: `4f992bd` re-synthesized the clip with a typed pause
  ("Into the [120ms] scene.") and lightened the hook's bit-crush, then `5fda1c8` changed the chorus
  to "into the image". At head no clip says "scene". (Applied 2026-12-22: the post now calls the
  150 ms tail the first fix and says the word still took a typed pause before the chorus was
  rewritten.)
- Nothing in the repository ties the "4 billion parameters" line to a named model; the naming is
  the author's.
- A region plays its full length whatever the step length, so a long word overlaps the next hit
  unless the part is cut (`.cut(1)`). The post does not mention it.
- The song post for tongues says cutting speech into notes is this post's subject; this post gives
  it three sentences. The song post for someone-at-your-door says four voice parts became one part
  with one reverb, which reads oddly beside "four chains".

## Left out on purpose

Song stories (what the lines say, mix histories, how each song came about) belong to the songs' own
Music posts. What the service costs, and which subscription pays for it, are not in the post.
