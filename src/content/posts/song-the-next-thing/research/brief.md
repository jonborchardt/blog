# Domain brief: the-next-thing

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/the-next-thing.strudel` (header comment and `song({...})` line), `songs/the-next-thing.notes.json`, `samples/user/next-thing-speech/` (`speech.json`, `LICENSE-ASSETS.md`), `samples/user/jazz/LICENSE-ASSETS.md`, `samples/user/rooms/LICENSE-ASSETS.md`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/combo.mjs`, `web/visual/tunnel.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 104`, `E:minor`, 128 bars in 10 sections, 4:55 (128 bars of about 2.308 s), `made` 2026-12-16 (requests in the notes are dated 2026-12-17). The dinner section is written half time; the tempo does not change.
- Parts: a swung second-line kit, tuba, trombone, two trumpets, a brass section for the refrain, marimbas and pizzicato strings in cleanup, piano and muted trumpet at bedtime, distant French horns and a bowed contrabass under everything, and four spoken parents.
- Packs: `jazz` (the kit), `next-thing-speech` (131 clips), `rooms`.

## What it is

Header: "A day of parents' instructions as an experimental funk piece for a New Orleans brass band". The day runs from getting out of the house to bedtime, then the finale piles the whole day up "until everything cuts off; silence; 'Okay. Let's try this again.'; the opening tuba bar". The refrain is an answer break: an instruction said in the open, "the horns shouting its rhythm back". The upload description matches the file (same form, 4:55, and it already says two worlds play at once).

## Details worth a sentence

- The genre was chosen by audition. Request 2026-12-17, "brass is the winner, with a break": funk, chamber, jazz, salsa, trip-hop and hip-hop versions were all built under the same vocal and deleted.
- Request 2026-12-17, "sound less flat, like real instruments in a room": every instrument got a recorded studio room and humanized timing. Then "did you add echo to the voice.. i dont like it as much": the voices went dry again.
- "cleanup cracks up": every raw part had its own 1.5 s reverb ("81% busy, 391 dropouts"); the harness was changed to share one, "21% busy, no dropouts".

## Visual

Header: `visual: { composition: 'overlay', worlds: ['combo', 'tunnel'] }`. The check prints `overlay: combo + tunnel`. This agrees with the expected table (combo with tunnel breathing over it). Neither world is new with the song: tunnel dates from 2026-09-19, combo from 2026-09-23. The notes record the choice: first "visual main combo, secondary ink", then "change ink to tunnel as the second visual".

**combo**, `about` in `lib/visual.json`: "A small band in a ring, each body the instrument it plays: best where parts trade the lead."

- Each player's body is its instrument: strings that are plucked and wobble, a membrane struck at a point, a column of air that swells for the length of the note, bars hit one at a time.
- Who has the floor is measured: a part playing above its own norm swells, brightens and leans in; the rest draw back and lean toward it.
- A player whose part is silent in a section walks off, and the ring respaces. A section boundary hands the floor over with a light going round the ring.

**tunnel**: "A wall of rings rushing at the camera at the tempo: the beat you can see coming, and it reads from across the room."

- Kick: throws a bright ring at the camera. Snare/clap: shocks the camera sideways. Hats: scatter grain on the wall. Bass: sets the radius. Melody: a glowing ribbon. Pad: fog at the vanishing point.

**Overlay.** Combo draws full frame and tunnel is drawn over it at an opacity that breathes from 0 to a peak and back, by default once every 8 bars (no `every` is set), higher in loud sections. Every part in this song is a raw part, so neither world gets a labeled kick, bass or melody; the four voices are players in the ring like any instrument. Lyrics are not shown.

(From the header comment of each world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. Text to speech: yes.

- Engine: Azure AI Speech (Microsoft), four stock voices at natural rate and pitch: en-US Sara, Jason, Davis and Nancy. Calm takes early, then styled takes (unfriendly, sad, whispering) from dinner on.
- Words: original household instructions from the song's brief ("the brief's lyrics"), one clip per line. Nothing is quoted from a film, broadcast or archive.
- No borrowed recording. The pack's license file: "Nobody's recorded voice is in these files."
- Kit: tripjazz's jazz kit one-shots from Freesound, CC0, no attribution required.
- Room: the live room of Genesis 6 Studio, impulse response by Daniel Johnston, OpenAIR, University of York, CC BY 4.0, attribution required.
- Every horn, mallet and string is a General MIDI soundfont.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/the-next-thing.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#the-next-thing.strudel` (same pair as the header).

## Caveats

- The notes hold a title and description but no upload URL.
- The notes say "114 new clips" for phase two; the pack now holds 131.
- How the two worlds draw a song made only of raw parts was read from header comments, not traced.
