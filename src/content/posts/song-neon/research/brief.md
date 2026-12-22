# Domain brief: neon

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/neon.strudel`, `songs/neon.notes.json`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/rave.mjs`, `web/visual/director.mjs`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 132`, `A:dorian`, 86 bars, 2:36, `made` 2026-09-20.
- Parts: Oberheim DMX kit in the verses, TR-909 in the drops, reese bass, acid bass, a chopped amen break (`brk`, 16 slices), wavetable hook, supersaw hoover, piano stabs, arp.

## What it is

New wave verses opening into old-school rave drops. Dorian gives "the deep house colour, not the sad one", and the harmony is seventh-chord vamps that hold rather than resolve (`i7`, `IV7`). The twist section re-cuts the amen every bar. The upload description matches the file ("Deep house and old-school rave: new wave verses opening into breakbeat drops at 132 BPM in A dorian, with an Oberheim DMX, a reese bass, a chopped amen break, acid bass, piano stabs and a hoover.").

## Details worth a sentence

- The first pass was rejected; the fix was "deeper, more interesting, heavier, not slower, sad or dark". The key went from A minor to A dorian and the bass became a reese in a 3+3+2 octave pump (`PUMP = '0 0 7 0 0 7 0 7'`).
- It was written for the rave world; the prompt says "for the rave visual".
- That first request also carries a personal remark; don't quote it.

## Visual

Header: `visual: 'rave'`. No composition is named, so the default overlay applies; the check prints `overlay: rave + tunnel`. That is rave full frame with tunnel breathing over it every 8 bars. The second world is not pinned and can change when worlds are added. It was tunnel on 2026-09-24 as well. No local render exists to check the upload.

**rave**, `about` in `lib/visual.json`: "The stage seen over a crowd of sock monkeys: built for a loud section."

- Ninety sock monkeys bob on the beat, harder as energy rises. Kick: they jump. Hats: heads turn.
- Melody: a truss of beams, colored by the note's pitch class and aimed by its pan. Bass: washes the faces in its pitch class. Pad: the haze the beams show in.
- Snare/clap: strobe. Riser: lasers over the heads. In loud passages one monkey sometimes crowd-surfs.
- One monkey has a nickname in the source. Leave names out of posts.

**tunnel**: "A wall of rings rushing at the camera at the tempo: the beat you can see coming, and it reads from across the room."

**Overlay.** Two worlds share one frame: the base draws full and the second is drawn over it at an opacity that "breathes" from 0 at the start of every 8 bars to a peak halfway through. The peak is higher in loud sections, and `every: n` spaces the visits to once per n bars. The song's `visual` header decides it; a song that names no composition gets `defaultComposition: "overlay"`, meaning its world plus the selection's next-best world.

(World behavior is from the header comment of each world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/neon.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#neon.strudel` (rave with tunnel over it today; the second world can drift).

## Caveats

- Which world an uploaded video shows is not recorded in the repo; watch the video before stating the second world. (Blog side: the thumbnail shows the rave crowd.)
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
