# Domain brief: black-ice

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/black-ice.strudel`, `songs/black-ice.notes.json`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/loom.mjs`, `web/visual/rave.mjs`, `web/visual/director.mjs`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `cps: 132 / 240` (132 BPM), `A:minor`, 120 bars, 11 sections, 3:38, `made` 2026-09-21.
- Parts: 909 kick and clap, three percussion parts (hats, open hats, rim tick), saw bass ostinato, square motif, a high "glass" sequence, triangle pad, filtered noise, and the borrowed clips.

## What it is

Mid-90s club techno built from "Six objects, arranged rather than added to": groove, bass, motif, glass, air, voice. The motif (`'0 ~ ~ 7 ~ ~ 4 ~ ~ 2 ~ ~ 7 ~ 4 ~'`, five notes) never follows the one chord change (`i@4 VI@2 VII@2`, Am to F to G). Verified in the file. Upload description: "Mid-90s club techno: dark, hypnotic and mechanical, 132 BPM in A minor, written for the soundtrack of a 1995 cyberpunk hacker movie that never existed."

## Details worth a sentence

- The length was cut by request from about 5:49 to 3:38 in steps ("make the first 5 sections half as long", "make all 4 outs 2 bars each", "make variation 8 bars").
- Request "raw and raw2 (the screams) need to be way less abrupt": every voice now fades in. The short cry plays at half speed with a 0.7 s attack.
- The borrowed loops are in 6/4, so a two-bar loop in the source spans three bars here.

## Visual

Header: `visual: { composition: 'overlay', worlds: ['loom', 'rave'], every: 32 }`, with the comment "loom full frame; rave visits over it for eight bars once every thirty-two, strongest in the loud sections". The check prints `overlay: loom + rave every 32 bars`. Loom is new with this song; rave is not.

**loom**, `about` in `lib/visual.json`: "A weaving machine making cloth: each part drives a mechanism and leaves its row behind."

- Kick: the beater's stroke, packing a row. Snare/clap: throws the next shuttle (the weft changes side and color). Hats: flick the heddles.
- Bass: drives the shaft; its pitch class picks the weave of the bar (plain, twill or satin). Melody: a pattern thread laid where its pitch falls, so the tune plots a figure down the cloth. Pad: the warp itself.

**rave**: "The stage seen over a crowd of sock monkeys: built for a loud section."

**Overlay.** Two worlds share one frame: the base draws full and the second is drawn over it at an opacity that "breathes" from 0 to a peak and back. The peak is higher in loud sections, and `every: n` spaces the visits to once per n bars. The song's `visual` header decides it.

(World behavior is from the header comment of each world's source; the step code behind it was not traced.)

## Credits

Exact wording in the notes description:

> "The strings, drone, echo and voices are sampled from Nine Inch Nails' multitracks of Demon Seed (The Slip) and 38 Ghosts (Ghosts I-IV), released under CC BY-NC-SA 3.0, and this track is shared under the same license: https://creativecommons.org/licenses/by-nc-sa/3.0/"

Verified against the file (one cut pack, six clips):

- Demon Seed drone: bassline through peak, except break2.
- Demon Seed strings: break, break2, peak.
- Ghosts 38 dub echo: first-voice, variation, peak.
- Three wordless Ghosts 38 vocal takes: a held cry (first-voice, break, break2, peak, plus once reversed), a short cry (payoff, variation, peak), a chopped take (variation).
- Everything else is written. No text to speech.

The track is CC BY-NC-SA 3.0 (noncommercial, share-alike). Keep the credit line and the license link in the post.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/black-ice.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#black-ice.strudel` (same worlds as the header; the cut pack is deployed).

## Caveats

- Which world an uploaded video shows is not recorded in the repo. (Blog side: the thumbnail shows the rave crowd with the loom's grid behind it.)
- The description's "nothing new after the first minute" is loose: the glass sequence first enters at 1:13 and the strings at 0:58. Prefer the header's "arranged rather than added to".
- The song's `prompt` says "~5:49"; it is 3:38.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
