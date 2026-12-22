# Domain brief: lights-in-the-sky-orchestral

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/lights-in-the-sky-orchestral.strudel` (header comment and `song({...})` line), `songs/lights-in-the-sky-orchestral.notes.json`, `samples/user/lights-in-the-sky-orchestral-voice/` (`LICENSE-ASSETS.md`, `regions.json`), `samples/user/rooms/LICENSE-ASSETS.md`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/permafrost.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `cps: 55 / 240` (55 BPM), `F:minor`, 54 bars in 9 sections, 3:56 (54 bars of about 4.364 s), `made` 2026-12-19.
- Parts: solo cello, double bass, a clarinet written low (the header calls it a bass clarinet), swelling and tremolo strings, violins, pizzicato bass, timpani, a concert bass drum, and the borrowed vocal. No kit.
- Packs: `lights-in-the-sky-orchestral-voice` (21 clips), `rooms` (`ir: 'hall'`).

## What it is

A new orchestral score written under an existing vocal. Header: "a cinematic score in F minor at 55 under the whole vocal of Nine Inch Nails' 'Lights in the Sky'", with "the 21 passages of the release's vocal stem... each played once, whole, at the instant it is sung on the record". Because "The record runs at 55 and this song does too", the record's bars are this song's bars. The chords were read from the stem: each verse line ends on an A natural, so each verse closes on F major and falls back to F minor in the empty bar, where the orchestra answers. The upload description matches the file (3:56, all 21 passages, same chapters).

## Details worth a sentence

- Request 2026-12-19, "remove the instruments, keep the vocals, rewrite as cinematic orchestral": it replaced an earlier techno arrangement under the same vocal; "the record's own tempo map says 55 throughout from 0 s".
- Request 2026-12-19, "mix and master": the strings were low-passed and pushed back "so cello, clarinet and voice read in front"; the last chorus sits "1.4 dB over the first, peak .783 under the .8 wall".
- "nothing else from the record is used" (header).

## Visual

Header: `visual: { world: 'permafrost', composition: 'single' }`. The check prints `single: permafrost`. This agrees with the expected table (permafrost). The world file first appears on 2026-12-19, the same date as the song, so permafrost is new with this song.

**permafrost**, `about` in `lib/visual.json`: "A frozen wilderness where the music is the weather: a walk out of a snowbound forest onto an enormous lake, the ice cracking on the kicks, a storm rising with the song and clearing after it."

- Kick: on the lake a fracture runs out from under the camera with a shock ring; in the forest the nearest boughs drop their snow.
- Snare: the wind turns round at once, with a hard crack on the ice. Hats: diamond dust.
- Bass: a gust front crossing the trees, or pressure blooming under the ice. Melody: a shaft of cold light that leaves frost where it lands. Pad: fog lying on the lake.
- Voice: "a long sample (a voice): a bank of fog rolling in from the distance, and the horizon and the aurora lit while it lasts." So each sung passage lights the sky.
- Sections: each gets a stage and one continuous camera move (isolation, discovery, pressure, whiteout at the peak, aftermath), never a cut. Silence stops time: the snow hangs in the air.

(From the header comment of the world's source; the step code behind it was not traced. Every part here is a raw part, so the world reads hits by what they are.)

## Credits

Exact wording in the notes description:

> "The vocal comes from the official multitrack of "Lights in the Sky" (The Slip, 2008), released by Nine Inch Nails under CC BY-NC-SA 3.0, and this track is shared under the same license: attribution to Nine Inch Nails, non-commercial, share-alike."

Verified against the file and the pack manifest:

- One song, one album: "Lights in the Sky", The Slip. No Ghosts I-IV or Year Zero material.
- One stem: the vocal stem, cut into 21 clips, one per sung passage, otherwise unprocessed (no level change, no resampling, "no fades"). All 21 are placed, in order, at their original times, in every section except the last.
- License in the manifest: `CC-BY-NC-SA-3.0`, "Attribution required: Nine Inch Nails". ShareAlike and NonCommercial carry to this track.
- Everything under the voice is written. No text to speech.
- Other borrowed sounds: the instruments are General MIDI soundfonts; the bass drum is credited to the VCSL pack; the hall is the `rooms` pack's Jack Lyons Concert Hall impulse by Alexander Duffell, OpenAIR, University of York, CC BY 4.0.

Keep the credit line and the license link (`https://creativecommons.org/licenses/by-nc-sa/3.0/`) in the post.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/lights-in-the-sky-orchestral.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#lights-in-the-sky-orchestral.strudel` (permafrost alone; the voice pack is tracked in the repo).

## Caveats

- The upload description says "the hall is a generated impulse response". The pack manifest says it is a recorded hall under CC BY 4.0, which needs attribution. Trust the manifest.
- The notes hold a title and description but no upload URL.
- Whether the voice pack is deployed to the play page was not checked.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
