# Domain brief: arrival (Music series entry)

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/arrival.strudel`, `songs/arrival.notes.json`, `npm run check` (exit 0), `lib/visual.json`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail. The long analysis post `/arrival/` has its own brief.

## Facts

- `bpm: 64`, `D:minor`, 59 bars, 3:41, `made` 2026-09-12.
- Parts: piano, harp, alto recorders, handchimes, tubular bells, organ pedal, bowed psaltery strings, a quiet choir pad.
- The "kit" is orchestral: timpani, low snare, triangles, suspended cymbal, bass drum.

## What it is

A first-contact film cue with two themes that never merge. The human theme (piano, harp, recorders) has `follow: true` and moves with the chords. The alien signal (handchimes, tubular bells) has `follow: false` and a fixed line (`'0 ~ ~ 6 ~ ~ 3 ...'`), so it never moves with the harmony. Verified in the file; the upload description matches ("Something is coming, and nobody fires a shot.").

## Details worth a sentence

- A phantom whistle took five requests on 2026-09-13 to find. It was a didgeridoo sample: "index 0 is a 0.7 s bark, and pitched down it is a descending whoop once a bar". The check now prints the file behind every sound as a result.
- Request "do what is right: put the orchestral percussion under the axes": the 808 was replaced by timpani and low snare, "the only non-orchestral sound is gone".
- The timpani sits at `level: 2` because it "measured 30 dB under the mix" at 1.

## Visual

Header now: `visual: { world: 'tunnel', composition: 'single' }`, pinned 2026-12-21. Before that there was no header and the world came from a seeded lottery. The local render is dated 2026-09-19 23:59, in the era when tunnel was the default for every song. (Blog side: the video's own thumbnail shows the tunnel.)

The visual is not new to this post, so the post gives it one sentence.

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/arrival.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#arrival.strudel` (shows tunnel alone, per the header).

## Caveats

- Which world an uploaded video shows is not recorded in the repo.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
