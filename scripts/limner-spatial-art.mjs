// Regenerate every picture and clip of a person in 3D, so all of them are real limner-spatial output:
// the JPEGs and WebMs of the people-in-3d post, its hero, and the 3D rows of the limner project page
// (src/assets/projects/limner/3d-*.png).
// Usage: node scripts/limner-spatial-art.mjs <strudel-bench clone> [scene ...]   (no scene: all of them)
// Needs a real GPU, and `npm install` in the clone. Cut meshes are kept in node_modules/.cache.
/* global LS, CAST, R, CV, b64, prepare -- they live in the page studio.mjs opens */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const [src, ...only] = process.argv.slice(2);
if (!src) {
  console.error("usage: node scripts/limner-spatial-art.mjs <strudel-bench clone> [scene ...]");
  process.exit(1);
}
process.env.CHROME ??= chromium.executablePath(); // the clone's playwright-core looks for its own build
const lib = (f) => import(pathToFileURL(resolve(src, "limner-spatial", f)).href);
const { open } = await lib("scripts/studio.mjs");
const { params, holding, keepHold } = await lib("schema.mjs");
const { stateOf } = await lib("described.mjs");
const { DESCRIBED, NAMES } = await lib("described-final.mjs");
const { ORDINARY } = await lib("ordinary.mjs");
const { CROWDS, crowdOf, lineUp } = await lib("crowds.mjs");
const { folk, personOf, rigOf, restOf, stanceOf, aged, FACES } = await lib("index.mjs");

const post = join(process.cwd(), "src/content/posts/people-in-3d");
const ad = join(process.cwd(), "src/assets/projects/limner");
const cache = join(process.cwd(), "node_modules/.cache/limner-spatial");
mkdirSync(cache, { recursive: true });

const told = (d) => params(stateOf(d));
const fiction = (name) => told(DESCRIBED[NAMES.indexOf(name)]);
/** Somebody from `folk`, with the pose they stand in. */
const made = (settings, stance = "contrapposto", face = "neutral") => {
  const person = personOf(settings);
  const rig = rigOf(person);
  const pose = {
    ...restOf(person),
    ...holding(person, rig),
    ...stanceOf(stance, rig, person.build),
  };
  return { person, rig, pose: keepHold({ ...pose, ...FACES[face] }, person, rig) };
};
const EMPTY = { prop: { style: "none" } }; // a dancer puts down what they hold
const row = (n, gap) =>
  Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * gap, z: 0, yaw: 0 }));

/** Open a page with these people in it; `run(page, cast)` gets them by key. */
async function stage(people, run, coarse = 1.6) {
  const cast = people.map((p, i) => ({ ...p, n: `p${i}` }));
  const { page, close } = await open({
    people: Object.fromEntries(cast.map((p) => [p.n, p.person])),
    coarse,
    out: cache,
    serve: { "/webm-muxer.mjs": resolve(src, "node_modules/webm-muxer/build/webm-muxer.mjs") },
  });
  page.setDefaultTimeout(0);
  // `shoot(t)` paints every view of a scene onto one canvas at twice the size, for smooth edges
  await page.evaluate(() => {
    globalThis.prepare = async ({ w, h, views }) => {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      const clips = {};
      for (const { who } of views)
        for (const { clip } of who) if (clip) clips[clip] ??= await LS.loadDance(clip);
      const shoot = (t) => {
        for (const v of views) {
          const [x, y, vw, vh] = v.box ?? [0, 0, w, h];
          const people = v.who.map(
            ({ n, pose, spot = {}, clip, late = 0, spin = 0, still, paint, marks }, i) => {
              const body = CAST[n];
              const at = { ...pose, ...spot, yaw: (pose.yaw ?? 0) + (spot.yaw ?? 0) + spin * t };
              const q = still ? { ...at, blink: 0 } : LS.idle(at, t + i * 1.7, i + 1);
              if (clip) q.body = LS.danceOf(body.rig, clips[clip], t + late);
              return {
                body,
                bones: new Float32Array(LS.poseOf(body.rig, q)),
                face: LS.faceOf(q),
                paint,
                marks,
              };
            },
          );
          R.draw({ set: v.set, people, cam: v.cam, width: vw * 2, height: vh * 2 });
          ctx.drawImage(CV, x, y, vw, vh);
          if (v.label) {
            ctx.font = "600 26px 'Segoe UI', system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "#efece5"; // the studio set's own paper
            ctx.fillRect(x, y + vh - 52, vw, 52);
            ctx.fillStyle = "#11171d";
            ctx.fillText(v.label, x + vw / 2, y + vh - 18);
          }
        }
      };
      return { canvas, shoot };
    };
  });
  try {
    await run(page, cast);
  } finally {
    await close();
  }
}
/** A scene as plain data: a rig has functions, and the page has its own copy of everybody anyway. */
const plain = (scene) =>
  JSON.parse(JSON.stringify(scene, (k, v) => (k === "rig" || k === "person" ? undefined : v)));
const save = (file, b64) => {
  const data = Buffer.from(b64, "base64");
  writeFileSync(file, data);
  console.log(`${file} ${(data.length / 1e6).toFixed(2)} MB`);
};
const still = async (page, file, scene, t = 0) =>
  save(
    file,
    await page.evaluate(
      async ({ scene, t, type }) => {
        const { canvas, shoot } = await prepare(scene);
        shoot(t);
        return b64(await (await canvas.convertToBlob({ type, quality: 0.88 })).arrayBuffer());
      },
      { scene: plain(scene), t, type: file.endsWith(".png") ? "image/png" : "image/jpeg" },
    ),
  );
/** A silent WebM (VP9, 30 frames a second) and its poster, taken at `poster` seconds. */
async function film(page, name, scene, seconds, poster = seconds / 3, bitrate = 2_500_000) {
  const video = await page.evaluate(
    async ({ scene, seconds, bitrate }) => {
      const { Muxer, ArrayBufferTarget } = await import("/webm-muxer.mjs");
      const { canvas, shoot } = await prepare(scene);
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: { codec: "V_VP9", width: scene.w, height: scene.h, frameRate: 30 },
      });
      let failed;
      const encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (e) => (failed = e),
      });
      encoder.configure({
        codec: "vp09.00.40.08",
        width: scene.w,
        height: scene.h,
        bitrate,
        framerate: 30,
      });
      for (let i = 0; i < Math.round(seconds * 30); i++) {
        shoot(i / 30);
        const frame = new VideoFrame(canvas, { timestamp: (i * 1e6) / 30 });
        encoder.encode(frame, { keyFrame: i % 90 === 0 });
        frame.close();
        while (encoder.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 4));
        if (failed) throw failed;
      }
      await encoder.flush();
      muxer.finalize();
      return b64(target.buffer);
    },
    { scene: plain(scene), seconds, bitrate },
  );
  save(join(post, `${name}.webm`), video);
  await still(page, join(post, `${name}.jpg`), scene, poster);
}

/** Head and shoulders, turned a little, as the library frames its own portraits. */
const bust = (p, { yaw = 0.24, tall = 0 } = {}) => {
  const { rig } = p;
  const k = rig.K * rig.scale;
  const y = (rig.HD[1] + (tall - 2) * rig.K) * rig.scale;
  const d = (185 + tall * 5) * k;
  return {
    who: [{ ...p, spot: { yaw }, still: true }],
    cam: { eye: [0, y + d * 0.03, d], at: [0, y, 0], fov: 0.38 },
  };
};
/** A camera far enough back for somebody `tall` centimeters high. */
const whole = (tall, low = 0) => ({
  eye: [0, tall * 0.5 + 12 - low, tall * 3.1],
  at: [0, tall * 0.47 - low, 0],
  fov: 0.38,
});
const crowd = (name, seed) =>
  crowdOf(name, seed).map(({ state }) => {
    const p = params(state);
    return { person: p.person, rig: p.rig, pose: p.pose, paint: p.paint, marks: p.marks };
  });
const lined = (cast, front, extra = {}) => {
  const line = lineUp(cast, front);
  return { cam: line.cam(), who: cast.map((p, i) => ({ ...p, spot: line.spots[i], ...extra })) };
};
const slug = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/ /g, "-");
const KINDS = ["giant", "orc", "visitor", "human", "elf", "goblin", "dwarf", "halfling"];

const scenes = {
  /** The two described people shown beside their texts: face and whole figure on one sheet. */
  async told() {
    const people = { "told-woman": told(ORDINARY[13]), "told-silver": fiction("Long John Silver") };
    await stage(
      Object.values(people),
      async (page, cast) => {
        for (const [i, name] of Object.keys(people).entries()) {
          const p = cast[i];
          const face = { ...bust(p), set: "studio", box: [0, 0, 640, 800] };
          const body = {
            who: [{ ...p, spot: { yaw: 0.24 }, still: true }],
            cam: whole(p.rig.height),
            set: "studio",
            box: [640, 0, 640, 800],
          };
          await still(page, join(post, `${name}.jpg`), { w: 1280, h: 800, views: [face, body] });
        }
      },
      1,
    );
  },
  /** All sixteen invented people in one room, at one scale. */
  async ordinary() {
    await stage(ORDINARY.map(told), async (page, cast) => {
      const view = { ...lined(cast, 8, { still: true }), set: "studio" };
      await still(page, join(post, "ordinary.jpg"), { w: 1920, h: 900, views: [view] });
    });
  },
  /** Five described people turning all the way round. */
  async turntable() {
    const people = [ORDINARY[13], ORDINARY[10], ORDINARY[8]].map(told);
    people.splice(1, 0, fiction("Long John Silver"));
    people.push(fiction("Captain Ahab"));
    await stage(
      people,
      async (page, cast) => {
        const spots = row(cast.length, 92);
        const who = cast.map((p, i) => ({ ...p, spot: spots[i], spin: (2 * Math.PI) / 10 }));
        const cam = { eye: [0, 125, 760], at: [0, 93, 0], fov: 0.3 };
        const scene = { w: 1280, h: 640, views: [{ who, cam, set: "studio" }] };
        await film(page, "turntable", scene, 10, 0.9);
      },
      1.2,
    );
  },
  /** One clip on eight kinds of people. */
  async salsa() {
    const people = KINDS.map((k, i) =>
      made({ ...folk(i + 3, k), ...EMPTY }, "plain", ["joy", "grin", "smile", "laugh"][i % 4]),
    );
    await stage(people, async (page, cast) => {
      const spots = row(4, 175);
      const who = cast.map((p, i) => ({
        ...p,
        clip: "salsa",
        spot: { ...spots[i % 4], x: spots[i % 4].x + (i > 3 ? 45 : -45), z: i > 3 ? 95 : -95 },
      }));
      const cam = { eye: [0, 215, 1150], at: [0, 92, 0], fov: 0.36 };
      await film(
        page,
        "salsa",
        { w: 1280, h: 640, views: [{ who, cam, set: "curtain" }] },
        10.2,
        6.5,
        4e6,
      );
    });
  },
  /** Eight clips on eight of the invented people. */
  async clips() {
    const acts = [
      ["moonwalk", 4, "Moonwalk"],
      ["roundhouse", 13, "Roundhouse kicks"],
      ["ballet", 8, "Ballet"],
      ["zombie", 6, "Zombie"],
      ["drums", 15, "Playing drums"],
      ["chicken-dance", 2, "Chicken dance"],
      ["tightrope", 11, "Tightrope"],
      ["t-rex", 9, "T. rex"],
    ];
    await stage(
      acts.map(([, i]) => told(ORDINARY[i])),
      async (page, cast) => {
        const views = acts.map(([clip, , label], i) => ({
          set: "studio",
          label,
          box: [(i % 4) * 400, Math.floor(i / 4) * 480, 400, 480],
          who: [{ ...cast[i], clip, spot: { yaw: 0.35 } }],
          cam: whole(Math.max(cast[i].rig.height, 150) * 1.2, 14),
        }));
        await film(page, "clips", { w: 1600, h: 960, views }, 8.4, 1.6, 4e6);
      },
    );
  },
  /** The eight written casts. */
  async crowds() {
    for (const [name, c] of Object.entries(CROWDS))
      await stage(
        crowd(name, c.seed),
        async (page, cast) => {
          const view = { ...lined(cast, c.front, { still: true }), set: c.set };
          const file = join(post, `crowd-${slug(name)}.jpg`);
          await still(page, file, { w: 1920, h: 900, views: [view] });
        },
        2,
      );
  },
  /** One cast list with two other seeds. */
  async recast() {
    const name = "Fantasy Tavern Patrons";
    const c = CROWDS[name];
    for (const seed of [21, 22])
      await stage(
        crowd(name, seed),
        async (page, cast) => {
          const view = { ...lined(cast, c.front, { still: true }), set: c.set };
          const file = join(post, `recast-${seed}.jpg`);
          await still(page, file, { w: 1920, h: 900, views: [view] });
        },
        2,
      );
  },
  /** The starship crew does the Charleston. */
  async crew() {
    const name = "Starship Crew";
    const c = CROWDS[name];
    const cast = crowd(name, c.seed).map((p) => {
      const person = personOf({ ...p.person, ...EMPTY });
      return { ...p, person, rig: rigOf(person) };
    });
    await stage(
      cast,
      async (page, people) => {
        const view = { ...lined(people, c.front, { clip: "charleston" }), set: "curtain" };
        view.who.forEach((w) => (w.spot = { ...w.spot, x: w.spot.x * 1.25, z: w.spot.z * 1.3 }));
        const { eye, at, fov } = view.cam;
        view.cam = { eye: [0, eye[1] + 60, eye[2] * 1.25], at, fov };
        await film(page, "crew", { w: 1440, h: 720, views: [view] }, 8.76, 1.4, 5e6);
      },
      2,
    );
  },
  /** One person at seven ages. */
  async ages() {
    const base = folk(12, "human", "feminine", 30);
    const plain = {
      ...base,
      ...EMPTY,
      hair: { style: "bob", color: "#5a2c1c" },
      hat: { style: "none" },
      glasses: { style: "none" },
    };
    const people = [4, 9, 16, 30, 50, 70, 92].map((years) =>
      made(aged(personOf(plain), years), "plain", "smile"),
    );
    await stage(
      people,
      async (page, cast) => {
        const spots = row(cast.length, 74);
        const who = cast.map((p, i) => ({ ...p, spot: { ...spots[i], yaw: 0.2 }, still: true }));
        const cam = { eye: [0, 116, 960], at: [0, 96, 0], fov: 0.25 };
        await still(page, join(post, "ages.jpg"), {
          w: 1600,
          h: 640,
          views: [{ who, cam, set: "studio" }],
        });
      },
      1.2,
    );
  },
  /** One face through eight expressions. */
  async faces() {
    const who = told(ORDINARY[9]);
    const names = [
      "neutral",
      "joy",
      "laugh",
      "surprise",
      "skeptical",
      "sneer",
      "sorrow",
      "haughty",
    ];
    await stage(
      [who],
      async (page, [p]) => {
        const views = names.map((face, i) => ({
          ...bust({ ...p, pose: { ...restOf(p.person), ...FACES[face] } }, { tall: 3 }),
          set: "studio",
          label: face,
          box: [(i % 4) * 400, Math.floor(i / 4) * 480, 400, 480],
        }));
        await still(page, join(post, "faces.jpg"), { w: 1600, h: 960, views });
      },
      1,
    );
  },
  /** The post's hero: a described cast, mid-dance. Listings crop it to the middle 60%. */
  async hero() {
    const picks = [
      [fiction("Captain Ahab"), "conducting", 2.2],
      [told(ORDINARY[10]), "chicken-dance", 1.4],
      [told(ORDINARY[7]), "party", 10],
      [told(ORDINARY[13]), "charleston-fancy", 0.8],
      [told(ORDINARY[4]), "salsa", 6.5],
      [told(ORDINARY[1]), "ballet", 1.2],
      [told(ORDINARY[8]), "chicken-dance", 3],
      [fiction("Quasimodo"), "happy", 1.7],
    ];
    await stage(
      picks.map(([p]) => p),
      async (page, cast) => {
        const spots = row(cast.length, 84);
        const who = cast.map((p, i) => ({
          ...p,
          pose: { ...p.pose, ...FACES.joy },
          clip: picks[i][1],
          late: picks[i][2],
          spot: { ...spots[i], z: i % 2 ? -20 : 20 },
          still: true,
        }));
        const cam = { eye: [0, 135, 1010], at: [0, 98, 0], fov: 0.285 };
        const scene = { w: 1500, h: 600, views: [{ who, cam, set: "curtain" }] };
        await still(page, join(post, "hero.png"), scene);
      },
      1.2,
    );
  },
  /** The project page's three rows: words, motion, casts. */
  async ad() {
    const woman = told(ORDINARY[13]);
    await stage(
      [
        woman,
        ...[
          ["dwarf", 3],
          ["elf", 4],
          ["giant", 7],
        ].map(([k, seed]) => made({ ...folk(seed, k), ...EMPTY }, "plain", "grin")),
      ],
      async (page, [w, ...dancers]) => {
        const yaws = [0.24, 1.57, 3.14];
        for (const [i, yaw] of yaws.entries())
          await still(page, join(ad, `3d-told-${i + 1}.png`), {
            w: 480,
            h: 640,
            views: [
              {
                who: [{ ...w, spot: { yaw }, still: true }],
                cam: whole(w.rig.height * 1.02),
                set: "studio",
              },
            ],
          });
        for (const [i, p] of dancers.entries())
          await still(page, join(ad, `3d-salsa-${i + 1}.png`), {
            w: 480,
            h: 640,
            views: [
              {
                who: [{ ...p, clip: "salsa", late: 6.5, still: true }],
                cam: whole(Math.max(p.rig.height, 150) * 1.12),
                set: "studio",
              },
            ],
          });
      },
      1.2,
    );
    const name = "Adventurers’ Guild";
    const c = CROWDS[name];
    await stage(
      crowd(name, c.seed),
      async (page, cast) => {
        const view = { ...lined(cast, c.front, { still: true }), set: "studio" };
        await still(page, join(ad, "3d-guild.png"), { w: 1440, h: 675, views: [view] });
      },
      1.6,
    );
  },
};

for (const name of only.length ? only : Object.keys(scenes)) {
  if (!scenes[name]) throw new Error(`no scene "${name}": ${Object.keys(scenes).join(", ")}`);
  await scenes[name]();
}
