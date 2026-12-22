# Domain brief: There's More Than Two Levels of Hell

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/levels-of-hell.strudel`, `songs/levels-of-hell.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`, the speech pack's `pack.json` and license note. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `bpm: 60` (one bar is four seconds), `D:minor`, 102 bars, 21 sections (intro, title, fifteen levels, a passage, a refrain, an interlude, an outro), 6:48, `made` 2026-11-12.
- Parts: piano right hand (single keys), piano left hand (soft shell chords), upright bass, a recorded jazz kit, and the voice.

## What it is

File header: "Slow spoken jazz noir, D minor, 60 bpm. A woman reads the levels like an official directory; the piano answers." "The music thins as the list goes down: levels 1-6 have both hands, bass and the kit; 7-9 lose most of the left hand and the snare; the lower levels (10-12) are single keys over one bass note a bar; after the long interlude 13-14 keep only a faint kick, and at fifteen the piano has nearly stopped. Nothing gets darker: she does not notice." At level fifteen: "two notes in seven bars".

## Details worth a sentence

- The voice is one clip per line, "each placed by hand on a beat, so no two pauses are the same length. 'Level n.' always falls on beat one."
- It began as "first two levels only, to prove the speech".
- An early note corrected the title: "it is levels of hell, not layers"; the refrain was re-recorded.
- The clips were evened by spoken loudness, not peak.

## Visual

Header: `visual: { composition: 'overlay', worlds: ['orrery', 'sediment'] }` with no `every`. The check prints `overlay: orrery + sediment`. Neither world is new to this post, so the post gives the visual one sentence.

## Credits

Speech. From the upload description: "Words: written for this song. Voice: synthetic speech (Azure AI Speech), one clip per line, placed by hand on the beat; nobody's recorded voice is in it." The pack's license field reads "Azure AI Speech synthetic voice output; Microsoft product terms", and its license note says the reading that those terms allow the audio in published media "has not been checked again here". There is no license link to give, so the credit paragraph carries none.

No Nine Inch Nails clips. Kit: GBS Jazz (pack jazz), Figure Drum Kits by tripjazz, Freesound, CC0 (lib/kits.json and samples/user/jazz/LICENSE-ASSETS.md in E:\github2\strudle). Piano: the public Strudel piano pack. Bass: a General MIDI soundfont.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/levels-of-hell.strudel` (the file name is shorter than the post slug).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#levels-of-hell.strudel`. The speech pack is marked to deploy. The local site build predates the song, so the live link was not confirmed from here.

## Caveats

- The notes file has no video URL for this song; the video id is the plan's, and its thumbnail shows the orrery.
- The notes mention 104 bars at one point; the song is 102.
