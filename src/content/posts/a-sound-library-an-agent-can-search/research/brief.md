# Domain brief: "A sound store an agent can shop"

Verified at store (strudel-pack) HEAD f58a799 and strudel-bench HEAD d3e739b on 2026-12-21.

Marks: [read] = read in the repo, [run] = produced by a command today, [computed] = arithmetic on read values, [inferred] = my reading, not proven.

## A. Strongest story

- The store works because it turns 18.2 GB of audio into a 22 MB text table an agent can filter with no audio present, plus two verbs and a receipt that travels with the purchase.
- The post's point is on the buyer's side: the first song built from the store (same night) fit every clip on paper and failed as a song. It was deleted, and the consumer repo now carries a rule (borrow last, mute test).
- Emphasize three things:
  - The MIDI file is the map, so no beat detection is needed.
  - The words are rank labels, not judgments: `straight` on 52.6%, a scream tagged `happy`, a synth "thanking you for watching".
  - Only 46 of 25,663 clips were ever bought, for four songs.
- Section 6 has a concrete, quotable trap: a store `l2` from a 6/4 song is three bars of a 4/4 song, so black-ice overrides `bars: 2` with `bars: 3`.

## B. Corrections since the report (fix 2a96103, merged as f58a799)

| Report said | Now | Mark |
|---|---|---|
| All 48 manifests say `license.album: "The Slip"` | 38 say `Ghosts I-IV`, 10 say `The Slip`. Only that field was rewritten; there was no rebuild. | run |
| An export's manifest repeats the wrong album | `export_pack` writes `"license": {**LICENSE, "album": albums}`. Slip-only gives `"The Slip"`, mixed gives `"Ghosts I-IV, The Slip"`. | run |
| `LICENSE` dict has `album` | Removed; `packer/licensing.py` is 29 lines with four keys: `license`, `license_url`, `attribution`, `source_url`. | read |
| Skill lists `heavy` and `spacious` | Skill lists `massive` and `dreamy` and says the old words match nothing (verbatim below). | read |
| Skill describes the stock as The Slip only | Still true of the frontmatter `description` only ("Nine Inch Nails "The Slip" stems..."). The body's "What it sells" names both releases. | read |
| 16 tests | 17 pass (one added in `tests/test_pack.py`, +12 lines). | run |
| 1,695 lines of code | 1,706: `packer/` 1,201 including vocab, `site/` 187, `tests/` 318. | run |
| HEAD 4252790, "no Python changed since 2026-09-21" | HEAD f58a799; three Python files changed today (`licensing.py`, `pack.py`, `store.py`). | run |
| Seven Slip manifests lack `song.album` | Still true (7 of 10); their `license.album` is correct. | run |

Unchanged, because `packs/index.json` is not in the fix diff (generatedAt still 2026-09-22T04:34:48Z); recounted today [run]:

- **Stock:** 48 packs (10 The Slip, 38 Ghosts I-IV), 560 stems, 25,663 clips (Slip 7,601, Ghosts 18,062).
- **Kinds:** `l1` 14,432; `l2` 6,562; `l4` 3,115; `hit` 1,227; `ph` 327.
- **Phrases:** 327, with 1,480 words.
- **Roles:** guitar 5,534; drums 4,214; other 3,120; keys 2,517; bass 2,401; synth 2,214; drone 1,802; vocal 1,664; perc 1,600; strings 490; winds 107.
- **Feel words:** `straight` 13,491 (52.6%); `very narrow` 6,913 (26.9%); `light` 4,732 (18.4%); `very light` 4,349 (16.9%); `narrow` 2,250 (8.8%). Every other plain word is 5,113 to 5,156 (19.9 to 20.1%) and every other "very" form is 3,955 to 3,987 (15.4 to 15.5%). 6 clips have no feel word.
- **Moods:** hypnotic 8,322 (32.4%); happy 7,296 (28.4%); chaotic 5,037 (19.6%); sad 4,483 (17.5%); playful 4,018 (15.7%); euphoric 3,124 (12.2%); cinematic 3,062 (11.9%); ominous 2,989 (11.6%). 2,549 clips have no mood.
- **Tempo and meter:** 54 to 158 bpm; 41 packs in 4/4, 4 in three, 2 in six, 1 in seven.
- **Audio:** 25,663 wavs, 18,201,728,122 bytes (18.2 GB), all on disk and gitignored (`packs/**/*.wav`).
- **In git:** 236 tracked files in the repo, 194 of them under `packs/` at 48.15 MB; `index.json` is 22.1 MB; `INDEX.md` is 85 KB and 1,212 lines, with the "Thank you for watching" row still at line 749.
- **Counter:** `packer/store.py` is still 95 lines.

Skill text, verbatim [read, `.claude/skills/sound-store/SKILL.md`, 72 lines]:

> Two list columns spell them as words, using strudel-bench's descriptors and overlays: `feel` (dark, bright, punchy, smooth, sparse, busy, massive, light, dreamy, dry, wide, narrow, swung, straight, human, mechanical, aggressive; *very* when far out; a heavy clip is spelled `massive` and a spacious one `dreamy`, `feel=heavy` and `feel=spacious` match nothing) and `moods` (sad, happy, ominous, euphoric, hypnotic, chaotic, playful, cinematic).

> ## Pick
> Choose the fewest clips that do the job: one drum loop, one bass loop, a phrase, not a bank. Prefer `l2` (two bars is what most riffs want), the loudest few in the section you need, and clips from one song so tempo is consistent. Show the user the shortlist (`--dry-run` prints the table) before copying anything.

## C. Section 6: how a pack lands in a song (strudel-bench side)

**Where bought packs live** [run]: `samples/user/<song>-cuts/`, committed to git, audio included. Four packs say "cut by strudel-pack" (two with the old spelling "strudle-pack"):

| Pack | Clips | Source songs | Song file | Public |
|---|---|---|---|---|
| `black-ice-cuts` | 6 (2 `l4`, 1 `l2`, 3 `hit`) | Demon Seed, 38 Ghosts | `songs/black-ice.strudel` | YouTube `watch?v=bQQtP1S_JWE`; not on the listen page |
| `ballast-cuts` | 2 (`l4` drones) | 2 Ghosts I, 9 Ghosts I | `songs/ballast.strudel` | YouTube `youtu.be/Bn_OR-vWTTM`; on the listen page |
| `holdfast-cuts` | 2 (`l4` guitar drones) | 26 Ghosts III | `songs/holdfast.strudel` | No YouTube entry in its notes; on the listen page |
| `lights-in-the-sky-low-orbit-remix-cuts` | 36 (33 `ph`, 3 `l1`) | Lights in the Sky | `songs/lights-in-the-sky-low-orbit-remix.strudel` | YouTube `youtu.be/ZHY2npEPD20`; on the listen page |

- Total 46 clips. All four packs have `"deploy": true`, and all four songs are in the local `dist/songs/` build.
- The listen-page list is `web/listen/published.json` (13 songs; black-ice is absent).
- Each pack folder holds the wavs plus `pack.json`, `strudel.json`, `manifest.json`, `LICENSE-ASSETS.md` from the export, and a `meta.json` that strudel-bench adds itself (per-file measurements; not from the store).
- These exports predate the fix: all four downstream `manifest.json` files still say `license.album: "The Slip"`, including the Ghosts-only ones. Their `pack.json` source strings and `LICENSE-ASSETS.md` are correct. [run]

**A bought `pack.json`** [read, `samples/user/black-ice-cuts/pack.json`, abridged to three of six samples]:

```json
{
 "deploy": true,
 "license": "CC-BY-NC-SA-3.0",
 "source": "Nine Inch Nails - Ghosts I-IV, The Slip multitracks (38 Ghosts, Demon Seed), https://www.nin.com/; cut by strudle-pack",
 "samples": {
  "demon_seed_strings_l2_003": { "bars": 2 },
  "demon_seed_tone_l4_001": { "bars": 4 },
  "38_ghosts_tr_vox2_hit_001": { "bars": 2.099 }
 }
}
```

**How a song references a clip** [read, `songs/black-ice.strudel`]. Three steps: declare the pack in the header, name the clip as a sample part's `sound`, attach the part to a section.

```js
// The borrowed loops count six beats to their bar (both songs are 6/4 at 132), so a store "l2" stands for three of
// these bars and an "l4" for six: every sample part writes its own bars.
const CRY = '38_ghosts_tr_vox3_hit_002', AH = '38_ghosts_tr_vox2_hit_001', CHOP = '38_ghosts_tr_vox1_hit_001';
const strings = { sound: 'demon_seed_strings_l2_003', bars: 3, level: .9, brightness: .45, space: .6, width: .7 };
const drone = { sound: 'demon_seed_tone_l4_001', bars: 6, level: 1, brightness: .4, width: .6 };
const echo = { sound: '38_ghosts_space_echo_lo_l4_001', bars: 6, level: .7, position: -.4, space: .6 };
const ahs = (mask, speed = 1) => voice(s(AH).mask(mask).speed(speed).attack(1.5).clip(3).release(2.5), .5).lpf(1800).pan(.45);

song({ saturate: .6, cps: 132 / 240, key: 'A:minor', seed: 95, kit: 'RolandTR909', packs: ['black-ice-cuts', 'rooms'],
  ...
  section('bassline', 8, { role: 'develop', progression: 'i',
    ...
    sample: drone,
```

- Loops go in as `sample:` / `sample2:` / `sample3:` parts.
- Hits and phrases go in as raw Strudel `s(NAME)` inside a `raw:` part's `pattern`, e.g. `raw2: { ...VA, level: .35, pattern: ahs("<1 0 0 0 0 0 0 0>") }`, which plays once every eight bars.
- The other songs use the same shape: `songs/ballast.strudel` has `const third = { sound: '2_ghosts_i_drone1_l4_003', bars: THIRD, level: .18, ... }` and `packs: ['ballast-cuts', 'rooms']`; `songs/holdfast.strudel` has `const root = { sound: '26_ghosts_iii_gtr_drone1_l4_002', bars: ROOT_D, level: .17, ... }`.
- Borrowed beds sit very low: levels of .12 to .18 in holdfast and ballast.

**What `bars` does at playback** [read, `lib/layers.mjs`]:

```js
// A sliced sample (the Compose page's sampler): `sound` is any loaded sample, begin..end the region of the file
// (fractions) that stands for `bars` bars at the section tempo, cut into `slices` equal pieces played in the order
// `pattern` writes ...
if (!plan.stretch) return p.speed((ctx.cps * (plan.end - plan.begin) * plan.ratio) / plan.bars).unit('c');
```

- `bars` is a claim: "this file lasts N bars of *this* song". The player sets the playback rate so it does. There is no time-stretch by default, so a wrong `bars` changes speed and pitch together.
- `pack.json`'s `samples.<name>.bars` is the default; the part's own `bars` wins. From `lib/packs.mjs` [read]:

```js
export const DEF_KEYS = ['sound', 'begin', 'end', 'bars', 'slices', 'stretch'];
export function resolveSample(attrs) {
  const [base, variant] = String(attrs.sound).split(':');
  const def = SAMPLES.get(base);
  if (!def) return attrs;
  const { pack, ...under } = def;
  return { ...under, ...attrs, sound: variant ? `${def.sound}:${variant}` : def.sound };
}
```

**The meter trap, worked** [computed from read values]:

- Demon Seed is 132 bpm with 6 beats per bar, so a store `l2` is 12 beats, or 5.45 s.
- black-ice is 132 bpm in 4/4 (`cps: 132 / 240`), where a bar is 1.82 s.
- So the clip is exactly 3 black-ice bars, hence `bars: 3` (and `bars: 6` for an `l4`).
- Left at the exported `bars: 2`, it would play 1.5 times too fast, about a fifth sharp.
- Seven store packs are not 4/4 [run]: `demon-seed` and `38-ghosts` (6 beats, 132 bpm); `1-ghosts-i`, `2-ghosts-i`, `9-ghosts-i`, `25-ghosts-iii` (3 beats); `30-ghosts-iv` (7 beats).
- Three of the four buying songs drew on non-4/4 sources. The catalog row has no meter column: `beats_per_bar` is only in the pack record and manifest.

**How the loader finds packs** [read, strudel-bench `CLAUDE.md` and `server.mjs` `userPacks()`]:

- The server scans `samples/user/`, one folder per pack. A loose audio file is a sound named after the file; a subfolder is a sound with variants.
- It reads `pack.json` as `{ deploy: true | false | [sounds], license, source, samples }`. A bad definition is reported as a problem, never thrown.
- A song declares packs with `packs: [...]` in the `song()` header.
- `npm run check` fails on a local-pack sound the song does not declare, and on a declared pack that is absent.
- No registration step exists: the export folder is the install.

**What `deploy` means** [read]:

- The store writes `"deploy": false` unless `--deploy` is passed: the pack plays locally and is left out of the public site build.
- The Pages build "ships only `deploy` packs (whole or subset), requires `license` to deploy, drops songs declaring a non-shipping pack", and re-checks shipped songs "so the build fails rather than playing silence online".
- The four bought packs were flipped to `true` on 2026-09-24 (commit "ship the NIN cuts packs with their terms"). [run]

**The rule, verbatim** [read, strudel-bench `CLAUDE.md`, section "Borrowed sounds (the sound store)"]:

> **Use it sparingly: never build a song around it.** A song is written from this repo's layers and packs first. A borrowed clip then fills one named gap the built-in sounds cannot. Atmosphere comes first: a drone, held strings or an echo texture under written parts, as in `songs/black-ice.strudel`. A voice is rarer: a breath or wordless fragment used as an instrument, always over other parts, never the main attraction. After that come a played riff or a recorded loop low under the kit. The test: with every borrowed part muted, the song still stands on its written parts. The failed first try (2026-09-21, since deleted) shows why: its tempo, key and lyric were chosen to fit five songs' clips, and the result was a collage, not a song.

> ...loops bind the tempo (and a loop's `bars` are its source song's, six beats in *Demon Seed* and *Ghosts 38*), phrases bind the pitch, a riff brings its chords, and borrowed words mean someone else's thing, so use one line as a motif or chop it into an instrument. Commit only the clips the song plays, with the export's `LICENSE-ASSETS.md`, so the song checks clean on a fresh clone.

Strudel skill, "Borrowing a voice or a riff (the sound store, sparingly)" [read, `.claude/skills/strudel/SKILL.md`]:

> Reach for it last, for a gap the built-in sounds cannot fill. ... Never pick the tempo, key, form or lyric to suit its clips; the 2026-09-21 test did, and every clip fitted on paper while the song failed.

> 1. **Song first.** Written parts in place and `npm run check` clean. Name the gap in one sentence ("the chorus needs one shouted word on beat four") and borrow for that only. The test: mute every borrowed part and the song still stands on its written parts.

> their `bars` are the source song's bars, so read `beats_per_bar` in the pack's `manifest.json` (six in Demon Seed and Ghosts 38, where an `l2` is three 4/4 bars) and write `bars` on the sample part

> 3. **Words.** One line or one word repeated is a hook; lines from several songs stitched into a story is a collage.

**The rule in practice** [read, `songs/black-ice.notes.json`, entries dated 2026-09-22]:

- The log is a run of requests turning the borrowed voice down: "the held ah measured 4.4 dB under the mix, the loudest thing in the break; now ... the voice sits at -7.9 under them"; "the three Ghosts 38 takes are screams, not breaths; every one now fades in instead of starting hard".
- The final-mix request includes "keep the pack to what the song uses".
- The low-orbit remix is the stated exception: its header says the voice is "every one of the 33 sung fragments", and "Nothing else is borrowed".

**License and credit downstream** [read]:

- **In the pack folder:** `LICENSE-ASSETS.md` and `manifest.json`, shipped beside the audio.
- **Site legal page (`legal.html`):** "Some songs here play clips cut from Nine Inch Nails multitrack releases (*The Slip*, *Ghosts I-IV*, nin.com), used under CC BY-NC-SA 3.0. Attribution: Nine Inch Nails. Those clips and anything built from them are NonCommercial and ShareAlike: they carry the same terms, not this site's MIT license."
- **Song header comment:** "(samples/user/black-ice-cuts, strudle-pack, CC BY-NC-SA 3.0)".
- **YouTube description (black-ice):** "The strings, drone, echo and voices are sampled from Nine Inch Nails' multitracks of Demon Seed (The Slip) and 38 Ghosts (Ghosts I-IV), released under CC BY-NC-SA 3.0, and this track is shared under the same license". The ballast description adds "attribution to Nine Inch Nails, non-commercial, share-alike".

## D. One catalog row

All 32 columns [run]: `pack title album bpm stem role sound kind bars seconds startBar section rmsDb peakDb transcript file pitchHz pitchRange wordsPerSec density brightness weight space articulation aggression groove variation organicness width register feel moods`.

`find` prints 11 of them by default: `sound pack stem role kind bars section rmsDb feel moods transcript`. `--json` gives the full record.

```json
{"pack": "discipline", "title": "Discipline", "album": "The Slip", "bpm": 122.0, "stem": "drums", "role": "drums",
 "sound": "discipline_drums_l2_015", "kind": "l2", "bars": 2, "seconds": 3.934427, "startBar": 31, "section": "Chorus 1",
 "rmsDb": -16.35, "peakDb": -3.54, "transcript": null, "file": "discipline/drums/drums-l2-015.wav",
 "pitchHz": null, "pitchRange": null, "wordsPerSec": null,
 "density": 0.61, "brightness": 0.55, "weight": 0.95, "space": 0.28, "articulation": 0.43, "aggression": 0.99,
 "groove": 0.26, "variation": 0.37, "organicness": 0.24, "width": 0.37, "register": null,
 "feel": ["very massive", "dry", "very aggressive", "straight", "mechanical"], "moods": ["hypnotic"]}
```

- `groove: 0.26` is the tie value shared by all 13,491 `straight` clips. [run]
- Where the words come from [read, `packer/vocab/__init__.py`]: "strudel-bench's vocabulary, copied from ... lib/ (descriptors.json, overlays.json). Refresh by copying again; the words are theirs so a shopper's request and strudel-bench's own describeAxes agree."
- A word appears when an axis is at least 0.15 from 0.5, and "very" at 0.35. A mood is the top two overlay vectors with cosine of at least 0.5.

## E. Shopping transcript, re-run today [run]

Rows are identical to the report. The only difference: the count line ("8 clips") goes to stderr, so in PowerShell it prints before the table rather than after.

```
> python -m packer find role=drums kind=l2 pack=discipline section=chorus --sort rmsDb --desc --limit 10
sound                    pack        stem   role   kind  bars  section   rmsDb   feel                                                          moods            transcript
discipline_drums_l2_015  discipline  drums  drums  l2    2     Chorus 1  -16.35  very massive, dry, very aggressive, straight, mechanical      hypnotic
discipline_drums_l2_016  discipline  drums  drums  l2    2     Chorus 1  -16.41  busy, very massive, dry, very aggressive, straight, mechanic
discipline_drums_l2_030  discipline  drums  drums  l2    2     Chorus 2  -16.41  busy, very massive, dry, very aggressive, straight, mechanic
discipline_drums_l2_029  discipline  drums  drums  l2    2     Chorus 2  -16.42  very massive, dry, very aggressive, straight, mechanical      hypnotic, happy
discipline_drums_l2_031  discipline  drums  drums  l2    2     Chorus 2  -16.44  very massive, dry, very aggressive, straight, mechanical, na  hypnotic
discipline_drums_l2_017  discipline  drums  drums  l2    2     Chorus 1  -16.46  very massive, dry, very aggressive, straight, mechanical, na  happy, hypnotic
discipline_drums_l2_032  discipline  drums  drums  l2    2     Chorus 2  -16.51  very massive, dry, very aggressive, straight, mechanical
discipline_drums_l2_018  discipline  drums  drums  l2    2     Chorus 1  -16.65  very massive, dry, very aggressive, straight, mechanical      hypnotic
8 clips
```

```
> python -m packer find transcript=feel --limit 12
sound                 pack        stem  role   kind  bars   section    rmsDb   feel                                                          moods               transcript
1_000_000_bv_ph_004   1-000-000   bv    vocal  ph    2.085  b2         -18.7   very busy, bright, light, dreamy, very aggressive, straight   happy, euphoric     I don't feel anything at all
1_000_000_bv_ph_007   1-000-000   bv    vocal  ph    0.487  b3         -19.86  very sparse, very bright, very light, aggressive, straight,   playful             feel
1_000_000_bv_ph_008   1-000-000   bv    vocal  ph    0.748  b3         -19.29  bright, dry, very aggressive, straight                        chaotic, happy      feel anything
1_000_000_bv_ph_009   1-000-000   bv    vocal  ph    0.884  Outro      -28.6   busy, bright, massive, dry, very punchy, aggressive, straigh  chaotic, happy      feel I
1_000_000_bv_ph_011   1-000-000   bv    vocal  ph    0.227  Outro Gtr  -23.78  busy, very bright, massive, very dreamy, aggressive, very sw  chaotic, playful    feel
1_000_000_bv_ph_016   1-000-000   bv    vocal  ph    0.238  Bass       -21.21  busy, very bright, very dreamy, very aggressive, human        euphoric, happy     feel
1_000_000_lv_ph_010   1-000-000   lv    vocal  ph    0.714  b1         -24.74  very sparse, bright, very light, very dry, aggressive, strai  happy               Feel
1_000_000_lv_ph_012   1-000-000   lv    vocal  ph    1.927  b1         -20.59  very sparse, very bright, very light, very dreamy, very aggr  playful             don't feel anything at all
1_000_000_lv_ph_030   1-000-000   lv    vocal  ph    2.301  b3         -29.08  sparse, bright, very light, very dreamy, aggressive, straigh  happy               don't feel anything at all
demon_seed_lv_ph_003  demon-seed  lv    vocal  ph    0.484  Riff 1     -29.13  light, dreamy, straight, mechanical, very wide                cinematic, chaotic  can feel it breathe
demon_seed_lv_ph_008  demon-seed  lv    vocal  ph    0.484  Hi tone    -29.16  sparse, aggressive, straight, human, very wide                happy, chaotic      feel it breathe
demon_seed_lv_ph_012  demon-seed  lv    vocal  ph    0.447  Hi tone    -31.13  busy, bright, dry, aggressive, swung, very wide               chaotic, playful    can feel it breathe
12 clips (first 12)
```

The line "don't feel anything at all" is tagged `happy` or `playful` in all three takes, which is a ready-made trust example.

```
> python -m packer export <dest> role=drums kind=l2 pack=discipline section=chorus --dry-run
(the same eight rows, in catalog order 015 016 017 018 029 030 031 032)
8 clips, 5.6 MB -> <dest>

> python -m packer export <dest> discipline_drums_l2_015 discipline_bass_l2_009 "transcript=feel anything at all" pack=1-000-000 stem=lv
4 clips, 2.7 MB -> <dest>  (pack.json, strudel.json, manifest.json, LICENSE-ASSETS.md)
```

Names and filters mix as a union: the two named clips, plus the two `lv` takes matching the filter set.

Folder after the real export [run]:

```
1_000_000_lv_ph_012.wav       599,804
1_000_000_lv_ph_030.wav       716,228
discipline_bass_l2_009.wav    694,080
discipline_drums_l2_015.wav   694,076
LICENSE-ASSETS.md                 667
manifest.json                   8,758
pack.json                         384
strudel.json                      221
```

`pack.json` (as written, with one-space indent; the report showed it compacted):

```json
{
 "deploy": false,
 "license": "CC-BY-NC-SA-3.0",
 "source": "Nine Inch Nails - The Slip multitracks (1,000,000, Discipline), https://www.nin.com/; cut by strudel-pack",
 "samples": {
  "discipline_drums_l2_015": { "bars": 2 },
  "discipline_bass_l2_009": { "bars": 2 },
  "1_000_000_lv_ph_012": { "bars": 1.927 },
  "1_000_000_lv_ph_030": { "bars": 2.301 }
 }
}
```

`strudel.json` is a flat map from sound name to file name (`"discipline_drums_l2_015": "discipline_drums_l2_015.wav"`, and so on).

`manifest.json` license block (after the fix):

```json
 "license": {
  "license": "CC-BY-NC-SA-3.0",
  "license_url": "https://creativecommons.org/licenses/by-nc-sa/3.0/",
  "attribution": "Nine Inch Nails",
  "source_url": "https://www.nin.com/",
  "album": "The Slip"
 },
```

The manifest then carries `packs` (the full pack records with markers, bpm and `beats_per_bar`) and `clips` (the full 32-column rows).

`LICENSE-ASSETS.md`, whole file:

```
# Asset license

This file covers the audio clips in this folder.

- Songs: 1,000,000, Discipline
- Artist: Nine Inch Nails
- Album: The Slip
- Source: https://www.nin.com/
- License: CC-BY-NC-SA-3.0 (https://creativecommons.org/licenses/by-nc-sa/3.0/)
- Attribution required: Nine Inch Nails

The clips are derivatives of the original multitrack release, cut on the bar grid or on detected activity, otherwise
unprocessed. The source license is ShareAlike and NonCommercial: anything built from these clips carries the same terms
and may not be used commercially. Attribute the artist. Provenance per clip (song, stem, bar, section, transcript) is in
manifest.json.
```

**Mixed Slip and Ghosts export** (`discipline_drums_l2_015` plus `20_ghosts_iii_pulsing_l1_002`, "2 clips, 1.0 MB") [run]:

- `pack.json` source: `"Nine Inch Nails - Ghosts I-IV, The Slip multitracks (20 Ghosts III, Discipline), https://www.nin.com/; cut by strudel-pack"`
- `LICENSE-ASSETS.md`: `- Songs: 20 Ghosts III, Discipline` and `- Album: Ghosts I-IV, The Slip`
- `manifest.json`: `"album": "Ghosts I-IV, The Slip"` (before the fix this said "The Slip")

## F. Audio

Paths are relative to each repo's root. All six store clips exist [run]. All are 44.1 kHz 16-bit; five are stereo and the talking synth is mono.

| Clip | Path (strudel-pack) | Length | Row summary |
|---|---|---|---|
| `discipline_drums_l2_015` | `packs/discipline/drums/drums-l2-015.wav` | 3.934 s | 2 bars, 122 bpm, bar 31, Chorus 1, -16.35 dB. Feel: very massive, dry, very aggressive, straight, mechanical. Moods: hypnotic. |
| `discipline_bass_l2_009` | `packs/discipline/bass/bass-l2-009.wav` | 3.934 s | 2 bars, 122 bpm, bar 35, Chorus 1, -17.98 dB, 69.6 Hz. Feel: very busy, very dark, very massive, dreamy, straight, very narrow. Moods: sad, chaotic. |
| `1_000_000_lv_ph_012` | `packs/1-000-000/lv/lv-ph-012.wav` | 3.400 s | 1.927 bars, 136 bpm, bar 51, section `b1`, -20.59 dB. Transcript "don't feel anything at all". Feel: very sparse, very bright, very light, very dreamy, very aggressive, very swung, mechanical, narrow. Moods: playful. |
| `7_ghosts_i_talking_synth_ph_001` | `packs/7-ghosts-i/talking-synth/talking-synth-ph-001.wav` | 4.620 s, mono | 1.887 bars, 98 bpm, bar 47, section `end`, role vocal, 3.25 words/s. Transcript "Thank you for watching and don't forget to like, share and subscribe for more videos!". Feel: busy, very dreamy, swung, human, very narrow. Moods: chaotic, playful. |
| `38_ghosts_tr_vox2_hit_001` | `packs/38-ghosts/tr-vox2/tr-vox2-hit-001.wav` | 5.725 s | hit, 2.099 bars, 132 bpm (6 beats per bar), bar 80, no section, no transcript, role vocal. Feel: very busy, bright, very light, dry, very smooth, straight, wide. Moods: euphoric, happy. |
| `20_ghosts_iii_pulsing_l1_002` | `packs/20-ghosts-iii/pulsing/pulsing-l1-002.wav` | 1.714 s | 1 bar, 140 bpm, bar 3, intro, role synth, -15.62 dB. Feel: sparse, very dark, very massive, very dreamy, very swung, very wide. Moods: ominous, cinematic. |

The scream is the same clip black-ice bought: it is `AH` in the song, also at `samples/user/black-ice-cuts/38_ghosts_tr_vox2_hit_001.wav` in strudel-bench.

black-ice-cuts clips, all under `samples/user/black-ice-cuts/` in strudel-bench:

- `demon_seed_strings_l2_003.wav`
- `demon_seed_tone_l4_001.wav`
- `38_ghosts_space_echo_lo_l4_001.wav` (10.91 s)
- `38_ghosts_tr_vox1_hit_001.wav` (1.63 s)
- `38_ghosts_tr_vox2_hit_001.wav`
- `38_ghosts_tr_vox3_hit_002.wav`

Rendered mp3s on disk in strudel-bench (`renders/` is gitignored) [run]:

- black-ice: `renders/after/black-ice.mp3` (5.2 MB, 2026-10-09, the post-rework mix; take this one). Also `renders/baseline/black-ice.mp3` and `renders/p2/black-ice.mp3`. There is no top-level `renders/black-ice.mp3`.
- black-ice per-part stems of one section: `renders/black-ice.payoff.{mix,sample,drums,bass,...}.wav`. These would serve a "borrowed part alone versus mix" demo with no new render.
- Others: `renders/ballast.mp3`, `renders/holdfast.mp3`, `renders/lights-in-the-sky-low-orbit-remix.mp3`, plus `ballast.deep.*`, `holdfast.open.*` and `...flood.*` part wavs.

License wording: `packer/licensing.py` and the export's `LICENSE-ASSETS.md` are quoted in B and E; the black-ice wording is in C. Release years: the downstream YouTube descriptions say "(Ghosts I-IV, 2008)" and "(The Slip, 2008)" [read]; the store itself records no year.

## G. Visuals: exact data

**(1) One stem on the bar grid**

The rule [read, `packer/loops.py`, `packer/pack.py` `BuildConfig`]:

- RMS is measured in 25 ms windows every 10 ms (`window_ms 25.0`, `hop_ms 10.0`).
- A window frame is "active" when its RMS is above -55 dBFS (`threshold_db -55.0`).
- The grid is walked from bar 1 in non-overlapping strides of 1, 2 and 4 bars (`sizes (1, 2, 4)`).
- A stride is kept when at least 75% of its frames are active (`min_active 0.75`).
- The three sizes are independent passes: the same audio is sold as an `l1`, inside an `l2`, and inside an `l4`. That is not deduplication, and the post should say so.

Discipline [run]:

- 122 bpm, 4 beats per bar; one bar is 1.967 s [computed]. The stems are 308.852 s, which is 157.0 bars [computed].
- Markers (bar, name): 2 intro, 6 gtr, 14 a1, 30 Chorus 1, 38 ReIntro, 42 a2, 58 Chorus 2, 66 piano, 74 Drm break, 82 Piano in, 90 Full vx, 98 Music Back, 122 Fade Start.
- 14 stems, 1,628 clips.

Real kept windows [run]:

| Stem | `l1` kept (bars) | `l2` kept (start bars) | `l4` kept (start bars) |
|---|---|---|---|
| drums | 3 to 154 (152 clips) | 3 to 153 (76) | 5 to 149 (37) |
| piano | 43-50, 55-58, 67-80, 83-154 (98) | 43-49, 55-57, 67-79, 83-153 (49) | 45, 69-77, 85-149 (21) |
| marimba | 123 to 154 (32) | 123 to 153 (16) | 125 to 149 (7) |

- Piano is the best stem to draw: it has visible dropped gaps at bars 1-42, 51-54, 59-66 and 81-82.
- It also shows the 4-bar stride losing material: `l4` at 41-44 is dropped because only bars 43-44 sound (50% is under 75%), and `l4` at 49-52 is dropped for the same reason.
- `discipline_drums_l2_015` is the 15th kept 2-bar window: bars 31-32, labeled "Chorus 1".
- The section label is "the last marker at or before the clip's start bar" (`section_at`).

One wrinkle to draw honestly:

- Audio consistently enters one bar after the marker bar. Piano starts at 43, 67 and 83 against markers at 42, 66 and 82; lead vocal at 15, 31 and 59 against 14, 30 and 58; marimba at 123 against 122. [run]
- So a clip that starts on the marker bar itself gets the new section's label one bar early. [inferred]
- I could not open the MIDI to say why: the source stems are not on this machine.

**(2) The flow** (nodes and edge labels)

1. Source: 560 stems plus one MIDI file per song (tempo 0x51, meter 0x58, markers 0x06).
2. `build` (cuts loops, hits and phrases; measures each clip; whisper for phrases).
3. Two outputs:
   - `packs/<song>/<stem>/*.wav`: 25,663 files, 18.2 GB, gitignored.
   - `packs/<song>/{manifest.json, pack.json, strudel.json, LICENSE-ASSETS.md}` plus `packs/index.json` and `packs/INDEX.md` (written by `index`): 194 files, 48 MB, in git.
4. `find` reads only `index.json`, so it works from a fresh clone.
5. `export <dest> ...` copies wavs and needs the audio. With the audio absent it prints "N clip(s) are not on disk (build the packs first, see README)" and exits 2 (per the report's read of `packer/cli.py`; not re-run).
6. `samples/user/<song>-cuts/` in the song repo: wavs plus the four files, committed.
7. `packs: ['<song>-cuts']` in the `song()` header.
8. `sample: { sound: 'demon_seed_tone_l4_001', bars: 6 }`.

Sizes to scale: 22.1 MB index, 48 MB of catalog, 18.2 GB of audio (about 380 to 1), and a purchase of 46 clips.

**(3) Feel word shares**

The data is in B. Suggested shape:

- Panel one: 14 bars at about 20% (dark, bright, busy, sparse, punchy, smooth, aggressive, massive, dreamy, dry, wide, swung, human, mechanical) with outliers `straight` 52.6%, `very narrow` 26.9%, `light` 18.4% and `narrow` 8.8%. Optionally stack each "very" form (about 15.5%) on its plain word.
- Panel two: the eight moods, with `happy` at 28.4%.
- Why `straight` is 52.6%: 13,491 clips measure swing as exactly 0 and share percentile 0.26, which is past the 0.15 threshold; there is no "very straight".

## H. Caveats: do not claim

- **Search quality is unmeasured.** There is no query set and no precision or recall figure. The evidence is 46 purchases.
- **Nothing proves the two analyzers agree.** There is no parity test between the numpy port and strudel-bench's JavaScript; "metric for metric" describes how the code was written. I did not re-diff the vocabulary files today (the report found them identical this morning).
- **Axes here are percentiles of this store, not knob positions.** There are eleven of them: no `drive`, plus `register`.
- **The fix is not complete downstream.** The four bought packs' `manifest.json` still say `album: "The Slip"`. The skill's frontmatter still describes the stock as The Slip only. The store's skill and strudel-bench's docs still point at a hard-coded local path, and strudel-bench's use the old spelling "strudle-pack".
- **The store cannot be rebuilt on this machine today.** The report found the source stems missing; I did not re-check the path. The manifest album fix was a field rewrite for that reason.
- **"Bar-exact" needs a qualifier.** The grid starts at bar 1 with fixed strides, so 2- and 4-bar windows do not snap to section starts, and labels can lead the audio by a bar (see G1).
- **Meter is not a catalog column.** `bars` is in source-song bars; the shopper must read `beats_per_bar` from the pack record.
- **`find` reports "N clips (first N)" at the limit, never the total match count.**
- **Do not call the bought clips "unprocessed" in songs.** They are filtered, slowed, reversed and chopped there. The license text's "otherwise unprocessed" describes the store's cuts only.
- **Do not say black-ice is on the listen page.** It is on YouTube and in the site build's song list, but not in `web/listen/published.json`.
- **holdfast has no YouTube entry** in its notes file.
- **The low-orbit remix is 36 of the 46 clips**, so "sparingly" describes three songs with 10 clips between them, plus one stated exception.
- **The two later remixes did not use the store** (`...-orchestral-voice`, `...-ferrous-remix-voice`), per the report; I did not re-read those two `pack.json` files today.
- **The deleted first try has no artifact.** Its only record is the two sentences quoted in C, so the post cannot describe how it sounded.
- **Not verified today:** the timeline and commit counts from the report (not re-run), the release years (only the downstream descriptions state 2008), and whether the YouTube links are live (no network check).
- **Transcribed lyrics are in the public catalog.** strudel-bench's remix rule says "lyrics are never written into any file". Quoting "don't feel anything at all" in the post is the author's call.

## Addendum

### 1. Kinds, how hits and phrases are cut, and sound names

README, verbatim [read]:

> Stem names lose the prefix they share (`Discipline Drums` → `drums`) and a shared last word (`Drone 37` → `drone`), and get a role from keywords (`vocal`, `drums`, `perc`, `bass`, `guitar`, `keys`, `strings`, `winds`, `drone`, `synth`, `other`; the map is in `source.py` and a change to it rebuilds the packs it touches on the next `build`). Each stem becomes:
>
> - **loops** `l1` `l2` `l4`: 1, 2 and 4 bar windows on the song's bar grid where the stem is playing at least 75% of the time. They start and end exactly on the bar, so `bars` makes them fit the tempo.
> - **hits** (perc, other, and vocal without whisper): bursts found by RMS activity, with a short tail.
> - **phrases** `ph` (vocal stems): faster-whisper (`small`, CPU, its own VAD) transcribes the stem, phrases are cut at word gaps over half a second, and the transcript rides along.

Skill, verbatim [read]:

> | kind | what | how to play |
> |---|---|---|
> | `l1` `l2` `l4` | 1 / 2 / 4 bar loops, cut exactly on the song's bar grid | `s("<sound>").fit()` at the song's tempo, `bars` tells Strudel the length |
> | `hit` | a detected burst (perc, one-shots, wordless vocals) with a short tail | `s("~ <sound>")` |
> | `ph` | a sung phrase with its transcript | `s("<sound>")` |
>
> Sound names look like `discipline_drums_l2_015`: `<song>_<stem>_<kind>_<nnn>`.

Constants [read, `packer/pack.py` `BuildConfig`, `packer/voice.py`]:

- **Loops:** every stem, every role. Sizes 1, 2 and 4 bars; kept when at least 75% of the window is above -55 dBFS (25 ms RMS windows, 10 ms hop).
- **Hits:** only for roles `perc`, `vocal` and `other` (`HIT_ROLES`), and only when the stem produced no phrases. Active frames (above -55 dBFS) are joined into regions; regions closer than 300 ms are merged (`merge_gap_ms`); regions shorter than 150 ms are dropped (`minimum_region_ms`); each kept region gets 30 ms of pre-roll and 200 ms of tail (`pre_roll_ms`, `post_roll_ms`). A hit's `bars` is its length divided by the bar length, to three places, so it is fractional (2.099 for the scream).
- **Phrases:** only for role `vocal`. Whisper `small` with word timestamps and its own VAD (`min_silence_duration_ms 500`, `speech_pad_ms 200`), `language="en"`, `no_speech_threshold=0.9`, `condition_on_previous_text=False`. Words are then regrouped: a phrase is a run of words with no gap longer than 0.5 s (`max_gap`), padded by 0.1 s on each side (`pad`). `bars` is again fractional.
- **Sound name:** `<pack id>_<stem>_<kind>_<nnn>`, with hyphens turned into underscores (pack `1-000-000`, stem `lv` gives `1_000_000_lv_ph_012`). The file on disk is `packs/<pack>/<stem>/<stem>-<kind>-<nnn>.wav`. The number counts clips of that kind within the stem, in order of appearance, starting at 001. Each pack's `strudel.json` also defines banks: `<pack>_<stem>` (every clip of a stem) and `<pack>_<stem>_<kind>`, addressed by index (`s("discipline_drums_l2:2")`).

### 2. The 11 axes, their metrics, and their words

Axis and metric from `packer/vocab/__init__.py` `AXES`; "what it reads" from the README table [read]. Words derived by applying `describe()` to the vendored `descriptors.json` [computed], and consistent with the catalog counts [run].

| Axis | Metric | What it reads | Word when low | Word when high |
|---|---|---|---|---|
| density | `onsetsPerSec` | how many hits | sparse | busy |
| brightness | `centroidHz` | spectral centre | dark | bright |
| weight | `lowRatio` | energy under 150 Hz | light | massive |
| space | `tail` | energy at the end of a bar vs its start | dry | dreamy |
| articulation | `crest` | peak over rms: punchy vs sustained | (none) | punchy |
| aggression | `flatness` | noise-like vs tonal spectrum | smooth | aggressive |
| groove | `swing` | lateness of off-beat eighths | straight | swung |
| variation | `novelty` | how unlike consecutive half-bars are | (none) | (none) |
| organicness | `jitter` | spread around the sixteenth grid | mechanical | human |
| width | `width` | side/mid energy | narrow | wide |
| register | `pitchHz` | autocorrelation pitch, tonal stems only | (none) | (none) |

- That is 17 words, matching the skill's list. Three slots have no word because no descriptor has that axis as its largest component: low articulation, and both directions of variation and register. Those axes can still be filtered by number (`variation=">.7"`).
- The rule: a word belongs to an axis direction when that axis is the largest component of the word's vector; the strongest such word wins, and on a tie the first in file order wins. That is why high weight is `massive` (0.35, listed before `heavy` at 0.35) and high space is `dreamy` (0.35, listed before `spacious` at 0.35).
- "Low" means a percentile of 0.35 or less, "high" 0.65 or more; "very" at 0.15 or less and 0.85 or more.
- `drive`, the twelfth strudel-bench axis, is absent: the README says it "has no honest measurement in strudel-bench either, so it is left out". The `happy` mood's vector includes drive, so here it rests on brightness and articulation alone.

## Review validation pass (2026-12-21)

Second expert pass on the finished draft, against the store and strudel-bench as they stood that day. Everything not listed here was confirmed.

Corrected in the post:

- **Zero-width clips.** 6,913 clips have a raw width of exactly 0, but only about half come from one-channel stems (3,492); the other 3,421 come from stereo stems with identical channels. The post now says they "have no stereo width at all".
- **The scream in black-ice.** It plays once per section in four sections (8, 8, 16 and 24 bars long), not "once every eight or sixteen bars". The echo is real: it lives in the song's voice helper, outside the quoted line.
- **Vocabulary.** Two files are copied, not one: descriptors (feel) and overlays (moods).
- **Moods per clip.** Up to two, those with cosine of at least 0.5: 15,217 clips have two, 7,897 have one, 2,549 have none.
- **Weight.** The axis is the share of a clip's energy under 150 Hz, not the amount.
- **The catalog row excerpt** also leaves out the non-empty file column.
- **Stem names.** The names in the opening are now the source files' own (LV, TR Vox2); lv and tr-vox2 are the store's normalized forms.
- **The song header excerpt** skips two keys between key and packs; the elision is now marked.

Confirmed, worth keeping on record:

- **The drone's level.** The four-bar payoff render has a per-part stem that holds the drone alone. Mix RMS -18.61 dBFS, drone -33.77: 15.2 dB under (left 15.0, right 15.3, mono sum 16.1, per bar 13.8 to 16.3). "About 15 dB" stands, for that render.
- **Grid figure.** Four-bar windows between bars 37 and 92: six kept (45, 69, 73, 77, 85, 89), six dropped half full (41, 49, 53, 57, 65, 81), two dropped silent (37, 61).
- **The ten non-remix clips**: five drones, one strings loop, one echo, three vocal hits.
- **Timeline**: 4 h 46 min from the first commit to the 48-pack catalog commit.
- **Quotes**: the skill sentence and the buyer's rule are verbatim; the elision drops three sentences ranking atmosphere, voice and riff.

Open:

- **License port.** The store records the unported 3.0 deed. Wikipedia's citations for both albums point at Creative Commons' "3.0 United States" deed. The post's credit now links the US deed; the store's license URL was not changed.
- **Volatile**: the 46 clips and four songs (now timestamped in the prose), and the 15 dB figure (tied to one render).
- The exported pack.json is written with one key per line; the post shows it compacted.
