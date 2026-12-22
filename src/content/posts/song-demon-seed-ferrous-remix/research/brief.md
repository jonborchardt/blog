# Domain brief: demon-seed-ferrous-remix

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/demon-seed-ferrous-remix.strudel` (header comment and `song({...})` line), `songs/demon-seed-ferrous-remix.notes.json`, `samples/user/demon-seed-ferrous-remix-voice/` (`LICENSE-ASSETS.md`, `regions.json`), `samples/user/rooms/LICENSE-ASSETS.md`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/accretion.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `cps: 110 / 240` (110 BPM), `C:minor`, 108 bars in 9 sections, 3:56 (108 bars of about 2.182 s), `made` 2026-12-18. The chords change every two bars: "55 bpm harmony under a 110 pulse".
- Parts: a TR-909 kick and clap (`RolandTR909`), metal ticks, a square bass (held, then rolling sixteenths), a sawtooth sequence, a pipe organ pedal on C, a bowed vibraphone motif, tubular bell, bowed brake drums, an anvil, and the borrowed vocal.
- Packs: `demon-seed-ferrous-remix-voice` (10 clips), `rooms` (`ir: 'hall'`).

## What it is

Industrial techno around a borrowed lead vocal that is rearranged, not followed. Header: the passages are "each whole, unclipped, unstretched, unpitched, once", and "Not the whole song, and not in the record's order: placed by how loud each passage is sung". A whisper sits over the opening drone; the yelling end of the long chant is "low-passed as if through a wall". The chords were written for a different vocal and this one "is not repitched to them either, so where it rubs, it rubs." The saved dissonance is "a phrygian Db (bII) grinding against a held C organ pedal".

## Details worth a sentence

- The only dated request is 2026-12-19, "mix and master": the held bass came down in the verse ("the held bass was most of the verse") and the hollow, and an empty voice part was removed; "whole song peak .621".
- The record is in six at 132 BPM and "nothing here is at its tempo", so each passage is placed in seconds, with the record's own gaps kept inside the run of three (0.77 s, 1.42 s).
- One shout is used twice in the turn, "each damaged differently": once behind the wall, once driven hard under a dark low-pass.

## Visual

Header: `visual: { world: 'accretion', composition: 'single' }`. The check prints `single: accretion`. This agrees with the expected table (accretion). The world file first appears on 2026-12-19, the same commit date as the song, so accretion is new with this song.

**accretion**, `about` in `lib/visual.json`: "A dark universe that builds itself: small bodies orbit, spiral together and merge, the camera pulls back on larger and larger systems, and every collision lands on a downbeat until one enormous body is left."

- Kick: a shock ring leaves every core and bumps each orbit outward. Snare: the dominant body cracks and erupts, and the camera's turn snaps a step.
- Hats: a grain enters and starts to fall in. Bass: gravity, the orbits tighten and surge forward.
- Melody: light by pitch (low notes the inner bodies, high the outer); the body flares and spins up.
- Pad or drone: bodies stretch toward what they orbit and the starfield bends round the cores.
- Voice: "a long unpitched sample (a voice) also sets the surfaces rippling and draws the moons into even formation".
- Sections: the song's boundaries are the script's moments, and collisions are timed so the impact lands exactly on a downbeat, the biggest on the downbeat of the climax.

(From the header comment of the world's source; the step code behind it was not traced.)

## Credits

Exact wording in the notes description:

> "The vocal comes from the official multitrack of "Demon Seed" (The Slip, 2008), released by Nine Inch Nails under CC BY-NC-SA 3.0, and this track is shared under the same license: attribution to Nine Inch Nails, non-commercial, share-alike."

Verified against the file and the pack manifest:

- One song, one album: "Demon Seed", The Slip. No Ghosts I-IV or Year Zero material.
- One stem: the lead vocal stem, cut into 10 clips at breaths. All 10 are used, in 11 placements, in seven of the nine sections (none in verse or last). One clip has a 1.2 s fade; one has short fades in and out; the rest are unprocessed in the pack. In the song several are low-passed or distorted, but none is repitched or stretched.
- License in the manifest: `CC-BY-NC-SA-3.0`, "Attribution required: Nine Inch Nails". ShareAlike and NonCommercial carry to this track.
- Everything else is written. No text to speech.
- Other borrowed sounds: the 909, organ, bells, vibraphone and metal come from the public Strudel packs, "each under its own license" (not checked one by one); the hall is the `rooms` pack's Jack Lyons Concert Hall impulse by Alexander Duffell, OpenAIR, University of York, CC BY 4.0.

Keep the credit line and the license link (`https://creativecommons.org/licenses/by-nc-sa/3.0/`) in the post.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/demon-seed-ferrous-remix.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#demon-seed-ferrous-remix.strudel` (accretion alone; the voice pack is tracked in the repo).

## Caveats

- The upload description's timing is wrong: it says "3 minutes 40" and puts the last section at 3:22. The file gives 3:56 of music and the last section at 3:38. Its other chapter times are right.
- The header says "eight passages"; the pack holds 10 clips (four are cut from one long chant).
- The arrangement began as a copy of an earlier setting of another song, "since deleted"; that file is not in the repo.
- The notes hold a title and description but no upload URL. Whether the voice pack is deployed to the play page was not checked.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
