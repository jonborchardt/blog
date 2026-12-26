// Regenerate the limner project page's art from limner itself, so every face on the page is real
// library output: the feature-row PNGs in src/assets/projects/limner/ and the hero source
// src/assets/projects/limner.svg (then: npm run render-hero -- projects/limner).
// Usage: node scripts/limner-art.mjs <path to a strudel-bench clone's limner folder>
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/limner-art.mjs <path to limner folder>");
  process.exit(1);
}
const L = await import(pathToFileURL(resolve(src, "index.mjs")).href);
const out = join(process.cwd(), "src/assets/projects");
const BG = "#ece7de"; // the same sheet color as the limner post's renders

/** A bust as an SVG string placed at x,y (toSvg's clip ids are process-unique, so nesting is safe). */
const bust = (p, x = 0, y = 0, w = 400) =>
  L.toSvg(L.portraitOps(p), BG).replace(
    "<svg ",
    `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.2}" `,
  );
// Chromium, not resvg: resvg panics on some dressed portraits.
const browser = await chromium.launch();
const page = await browser.newPage();
const png = async (name, svg, width) => {
  await page.setContent(
    `<body style="margin:0">${svg.replace("<svg ", `<svg style="display:block;width:${width}px" `)}</body>`,
  );
  await page
    .locator("svg")
    .first()
    .screenshot({ path: join(out, "limner", name) });
  console.log(`limner/${name}`);
};
const sheet = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// Seed and Draw rows: the README's own example person.
const dwarf = L.person({ cast: "dwarves", seed: 7 });
await png("dwarf.png", sheet(400, 480, bust(dwarf)), 640);

// Dress row: one identity, three stylings.
const sitter = L.archetype({ cast: "editorial", seed: 5, name: "braided" });
const looks = {
  "dress-home.png": {},
  "dress-suit.png": { expression: "grin", costume: "severeBlackSuit" },
  "dress-hat.png": { expression: "deadpan", costume: "oversizedGraphicHoodie", hat: "bucketHat" },
};
for (const [name, styling] of Object.entries(looks))
  await png(name, sheet(400, 480, bust(L.dress(sitter, styling))), 640);

// Shape row: one person, one parameter swept (the README's own --sweep example).
const shaped = L.person({ cast: "humans", seed: 3 });
for (const density of [0.2, 0.5, 0.9])
  await png(
    `shape-${density * 10}.png`,
    sheet(
      400,
      480,
      bust({ ...shaped, facialHair: { style: "fullBeard", density, mustache: true } }),
    ),
    640,
  );

// Pose row: one identity in three stances, mapped as the README maps them.
for (const name of ["directFrontal", "swaggerLean", "handsUp"]) {
  const st = L.stanceOf(name);
  const pose = {
    headTilt: st.tilt,
    turn: st.turn,
    shoulder: st.shoulder,
    headX: st.headX,
    headY: st.headY,
  };
  await png(
    `stance-${name}.png`,
    sheet(400, 480, bust(L.dress(sitter, { pose, props: st.props }))),
    640,
  );
}

// Machine row: one robot, three expressions.
const robot = L.archetype({ cast: "robots", seed: 4 });
for (const expression of ["deadpan", "grin", "squint"])
  await png(`robot-${expression}.png`, sheet(400, 480, bust(L.dress(robot, { expression }))), 640);

// Light row: the same sitter under the noir look.
await png("light-noir.png", sheet(400, 480, bust(L.dress(sitter, { lighting: "noir" }))), 640);

// Cast row: four races at one scale on one floor. renderFigure's view is -90 -200 580 1284 with the
// feet on its bottom edge; the top 60 units are empty even above a dragonborn's horns.
const races = [
  ["halflings", 4],
  ["dwarves", 7],
  ["humans", 3],
  ["dragonborn", 2],
];
const CROP = 60;
const figures = races
  .map(([cast, seed], i) =>
    L.renderFigure({ ...L.person({ cast, seed }), background: null }).replace(
      "<svg ",
      `<svg x="${i * 580}" y="${-CROP}" width="580" height="1284" `,
    ),
  )
  .join("");
await png(
  "statures.png",
  sheet(
    2320,
    1284 - CROP + 40,
    `<rect width="2320" height="${1284 - CROP + 40}" fill="${BG}"/>${figures}`,
  ),
  1392,
);
await browser.close();

// Hero: sliders and a seed feed a framed portrait, with more people around it.
const tile = ([cast, seed], x, y) =>
  `<svg x="${x}" y="${y}" width="130" height="156"><clipPath id="t${x}-${y}"><rect width="130" height="156" rx="8"/></clipPath><g clip-path="url(#t${x}-${y})">${bust(L.person({ cast, seed }), 0, 0, 130)}</g></svg>`;
const slider = (label, y, to) =>
  `<text x="356" y="${y}" font-family="IBM Plex Sans" font-size="20" font-weight="600" fill="#555f69">${label}</text><path d="M356 ${y + 20} H564" stroke="#d9dfe3" stroke-width="8" stroke-linecap="round"/><path d="M356 ${y + 20} H${to}" stroke="#006a90" stroke-width="8" stroke-linecap="round"/><circle cx="${to}" cy="${y + 20}" r="11" fill="#fafcfe" stroke="#11171d" stroke-width="4"/>`;
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 600" width="1500" height="600">
  <title>Sliders and a seed feed a framed portrait of a generated dwarf, with more generated people around it</title>
  <rect width="1500" height="600" fill="#fafcfe"/>
  <path d="M0 548 H1500" stroke="#d9dfe3" stroke-width="3"/>
  <g opacity="0.45">
    ${tile(["orcs", 38], 150, 56)}${tile(["punks", 136], 24, 222)}${tile(["tieflings", 59], 150, 388)}
    ${tile(["gothic", 115], 1220, 56)}${tile(["steampunks", 108], 1346, 222)}${tile(["scifi", 73], 1220, 388)}
  </g>
  <rect x="330" y="118" width="260" height="364" rx="16" fill="#fafcfe" stroke="#11171d" stroke-width="6"/>
  ${slider("face", 172, 506)}${slider("eyes", 234, 416)}${slider("hair", 296, 536)}${slider("pose", 358, 456)}
  <rect x="356" y="414" width="208" height="44" rx="22" fill="#deeef5" stroke="#006a90" stroke-width="3"/>
  <text x="460" y="443" text-anchor="middle" font-family="IBM Plex Sans" font-size="22" font-weight="700" fill="#11171d">seed 7</text>
  <path d="M604 300 H640" stroke="#11171d" stroke-width="6" stroke-linecap="round"/>
  <path d="M632 286 L650 300 L632 314 Z" fill="#11171d"/>
  <clipPath id="frame"><rect x="664" y="96" width="340" height="408" rx="16"/></clipPath>
  <g clip-path="url(#frame)">${bust(dwarf, 664, 96, 340)}</g>
  <rect x="664" y="96" width="340" height="408" rx="16" fill="none" stroke="#11171d" stroke-width="6"/>
  ${tile(["robots", 143], 1040, 132)}${tile(["elves", 24], 1040, 312)}
</svg>
`;
writeFileSync(join(out, "limner.svg"), hero);
console.log("limner.svg written; now run: npm run render-hero -- projects/limner");
