# Domain brief: eleven-forty-two

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/eleven-forty-two.strudel` (header comment and `song({...})` line), `songs/eleven-forty-two.notes.json`, `samples/user/eleven-forty-two-speech/` (`speech.json`, `LICENSE-ASSETS.md`), `npm run check` (exit 0), `lib/visual.json`, `web/visual/caseboard.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 128`, `F:phrygian`, 142 bars in 9 sections, 4:26 (142 bars of 1.875 s), `made` 2026-12-09 (the first request in the notes is dated 2026-12-10).
- Parts: a TR-909 (`RolandTR909`: a thud, a rim tick, hats, later a four-on-the-floor kick and a snare), a sine sub, a two-note sawtooth loop, a plucked square line, a pad, a sixteenth square line, and one spoken voice.
- Packs: `eleven-forty-two-speech` (11 clips).

## What it is

Dark minimal techno with a detective reading the evidence. Header: "one two-note loop (F to G-flat) and a voice reviewing evidence. The loop never changes rhythm". In the first drop the loop falls an octave and "the half-step is gone: F to E-flat". The voice is "one reader, eleven clips"; "Muted, the track still stands." The upload description matches the file (same form, 4:26, eleven clips).

## Details worth a sentence

- Request 2026-12-10, "the pad jumps in volume instead of linear, make it smooth": the bridge pad became one voice rising in "sixteen even per-bar steps".
- Request 2026-12-10, pinned listening notes including "clap silly" and "break2 stutter is a gimmick": the clap was removed, the stutter was removed, and the ending grew from 2 to 8 bars under the last line.
- The remaster notes: "No room, humanize or compressor: the brief is dry and mechanical, and a compressor raises these peaks".

## Visual

Header: `visual: { world: 'caseboard', composition: 'single' }`. The check prints `single: caseboard`. This agrees with the expected table (caseboard). The world file dates from 2026-11-23, about two weeks before the song, so the world came first and the song was written to it (the song's own prompt ends "caseboard visual").

**caseboard**, `about` in `lib/visual.json`: "A detective's evidence board worked over the song: snares pin up photos, maps and notes, the melody runs red yarn and the marker, suspects are crossed out one by one, and the case closes at the end."

- Snare: pins something up. Clap: brings two papers that share a fact side by side and ties them.
- Melody: runs yarn from new evidence to its suspect, or takes the marker to a paper (a long note is a highlighter stroke, a loud one a box or star, a quiet one a question mark).
- Hats: the breeze and the handwriting. Kick: thumps the wall and stirs the dust. Bass: a wave down the strings. Pad: the air in the room. Riser: ties faster.
- The story runs on song progress, not on hits: a decoy is circled at 38%, cleared at 55%, and "at 98% the stamp lands", so the case closes with the song. The label on the frame is the song's name.
- Speech is not mapped: the spoken clips are raw parts, with no special voice behavior in the header. The case on the board is seeded, not this song's script.

(From the header comment of the world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. Text to speech: yes.

- Engine: Azure AI Speech (Microsoft), one stock voice, en-US Andrew Multilingual, at rate -6% and pitch down one semitone.
- Words: eleven short original lines written for the song from its brief, among them "Eleven forty-two.", "He said he left at eleven.", "Play that again.", "So whose voice is that?" and "He never left." Nothing is quoted from a film, broadcast or archive.
- No borrowed recording. The pack's license file: "Nobody's recorded voice is in these files." The "tape" sound on the suspect's statement is a band-pass filter on the same synthetic voice.
- Other sounds: TR-909 samples from the public Strudel packs; everything else is synthesized. No reverb.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/eleven-forty-two.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#eleven-forty-two.strudel` (caseboard alone, as the header says).

## Caveats

- The notes hold a title and description but no upload URL.
- The notes say "76 > 144 bars" for the second pass; later cuts leave 142.
- Who wrote the eleven lines (the brief or the agent working from it) is not recorded; the notes only say "written from the brief".
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
