# Domain brief: held

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/held.strudel`, `songs/held.notes.json`, `npm run check` (exit 0), `lib/visual.json`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `cps: .27` (64.8 BPM; the description says 65), `D:dorian`, 28 bars, 4 sections (8, 8, 8, 4), 1:44, `made` 2026-09-22 (the first request is dated 2026-09-23).
- Parts: cello, violin, flute, piano, arco contrabass, pizzicato contrabass, a string ensemble bed, and a sub (sine plus pipe organ pedal).

## What it is

A slow chamber piece built around a low end you can feel. The bottom is in stages: a sine on the chord root at d2 with an organ pedal an octave under it, an arco contrabass, and a dry pizzicato on the downbeat. Progression `i IV VII III` (Dm, G, C, F). The upload description matches the code ("Modern chamber music: a slow piece in D dorian at 65 BPM for cello, violin, flute, piano, contrabass and a string bed, built around a low end deep enough to feel rather than only hear.").

## Details worth a sentence

- The lesson, from the file: "the octave matters more than the waveform. A sine at d1 (36.7 Hz) is inaudible on a laptop, a phone or most headphones". It was settled when the author typed a bare 65 Hz sine and it was plainly bassy.
- Seven raw parts meant seven copies of a 3.2 s hall reverb, and the climax "traced 59% busy with dropouts"; the strings were rebuilt as layers sharing one reverb.
- The sub is "bone dry (space 0)" because a long hall smears a drone that low.

## Visual

Header: `visual: { world: 'swarm', composition: 'single' }`, so swarm alone. Set by the request "make the visual swarm by itself"; the lottery had picked swarm with orrery over it.

**swarm**, `about` in `lib/visual.json`: "One flock streaming after the melody: mass and flow rather than separate hits."

The visual is not new to this post, so the post gives it one sentence.

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/held.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#held.strudel` (swarm alone, per the header).

## Caveats

- Which world an uploaded video shows is not recorded in the repo. (Blog side: the thumbnail shows the flock.)
- The song file's first header line is stale: it says "a sawtooth and a pipe organ pedal together at d1, an arco contrabass at d2". The code and the description say a sine at d2 with the pedal an octave under.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
