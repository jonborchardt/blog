// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkDist, collectExternalLinks, hoistBodyStyles } from "./dist-checks";

const BASE = "/blog";
const SITE = "https://example.test";

const page = (
  file: string,
  body: string,
  opts: { path?: string; head?: string; canonical?: boolean; mdLink?: string | false } = {},
) => ({
  file,
  html: `<!doctype html><html><head><title>${file}</title>
    <meta name="description" content="A description that is long enough.">
    ${opts.canonical === false ? "" : `<link rel="canonical" href="${SITE}${BASE}${opts.path ?? "/" + file.replace(/index\.html$/, "")}">`}
    <meta property="og:image" content="${SITE}${BASE}/og/site.png">${opts.head ?? ""}${mdLinkTag(file, opts.mdLink)}</head>
    <body>${body}</body></html>`,
});

const mdFile = (file: string) => file.replace(/\.html$/, ".md");
const mdLinkTag = (file: string, href?: string | false) =>
  file === "404.html" || href === false
    ? ""
    : `<link rel="alternate" type="text/markdown" href="${href ?? `${BASE}/${mdFile(file)}`}">`;
/** llms.txt lines for these dist files, as the build writes them. */
const llmsFor = (files: string[]) =>
  files.map((f) => `- [${f}](${SITE}${BASE}/${mdFile(f)}): d`).join("\n");

const NOINDEX = `<meta name="robots" content="noindex, nofollow">`;

/** Every page gets its Markdown copy and llms.txt line unless `agent` takes them away. */
const run = (
  pages: ReturnType<typeof page>[],
  files: string[] = [],
  agent: { noCopy?: string; unlisted?: string } = {},
) => {
  const html = pages.map((p) => p.file);
  return checkDist({
    pages,
    files: [...files, ...html, ...html.filter((f) => f !== agent.noCopy).map(mdFile)],
    base: BASE,
    site: SITE,
    llmsTxt: llmsFor(html.filter((f) => f !== agent.unlisted)),
  });
};

describe("checkDist", () => {
  it("passes a clean site and reports stats", () => {
    const r = run(
      [
        page("index.html", `<a href="/blog/resume/">Resume</a><a href="/blog/rss.xml">RSS</a>`),
        page(
          "resume/index.html",
          `<h2 id="bio">Bio</h2><a href="/blog/#top">home</a><a href="#bio">bio</a>`,
        ),
        page("404.html", `<img src="/blog/x.png" alt="An x" width="1" height="1">`, {
          canonical: false,
          head: NOINDEX,
        }),
      ],
      ["rss.xml", "x.png"],
    );
    // noindex 404 needs no canonical; "#top" on index is missing → one error expected
    expect(r.errors).toEqual([
      expect.stringContaining('resume/index.html: link "/blog/#top" points to #top'),
    ]);
    expect(r.stats).toEqual({ pages: 3, links: 4, images: 1, clips: 0 });
  });

  it("passes audio clips that resolve and are labelled", () => {
    const r = run(
      [
        page(
          "post/index.html",
          `<audio src="/blog/_astro/a.mp3"></audio>
           <button data-src="/blog/_astro/b.mp3" aria-label="Play contact, drums only">x</button>`,
        ),
      ],
      ["_astro/a.mp3", "_astro/b.mp3"],
    );
    expect(r.errors).toEqual([]);
    expect(r.stats.clips).toBe(2);
  });

  it("flags an audio clip that is not in dist and a play button with no name", () => {
    const r = run([
      page(
        "post/index.html",
        `<audio src="./missing.mp3"></audio><button data-src="/blog/_astro/b.mp3"></button>`,
      ),
    ]);
    expect(r.errors).toHaveLength(3);
    expect(r.errors[0]).toMatch(/audio src="\.\/missing\.mp3" does not resolve .* import the clip/);
    expect(r.errors[1]).toMatch(/audio data-src=.* does not resolve/);
    expect(r.errors[2]).toMatch(/play button for ".*b\.mp3" has no accessible name .* aria-label/);
  });

  it("flags hardcoded root links outside the base with a fix", () => {
    const r = run([page("index.html", `<a href="/archive/">x</a>`)]);
    expect(r.errors[0]).toMatch(/index\.html: link "\/archive\/" .*outside the base .* href\(\)/);
  });

  it("flags links to missing pages and missing fragments", () => {
    const r = run([page("index.html", `<a href="/blog/nope/">x</a><a href="#missing">y</a>`)]);
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toMatch(/"\/blog\/nope\/" does not resolve .* fix the path/);
    expect(r.errors[1]).toMatch(/#missing which does not exist on index\.html .* heading/);
  });

  it("flags images without alt, with undeclared-empty alt, or without dimensions", () => {
    const r = run(
      [
        page(
          "index.html",
          `<img src="a.png" width="1" height="1">
         <img src="b.png" alt="" width="1" height="1">
         <img src="c.png" alt="ok">
         <img src="d.png" alt="" aria-hidden="true" width="1" height="1">`,
        ),
      ],
      ["a.png", "b.png", "c.png", "d.png"],
    );
    expect(r.errors).toEqual([
      expect.stringMatching(/a\.png.*no alt attribute .* add meaningful alt/),
      expect.stringMatching(/b\.png.*empty alt but is not marked decorative/),
      expect.stringMatching(/c\.png.*lacks width\/height/),
    ]);
  });

  it("flags alt text over 100 characters", () => {
    const r = run(
      [page("index.html", `<img src="a.png" alt="${"x".repeat(101)}" width="1" height="1">`)],
      ["a.png"],
    );
    expect(r.errors).toEqual([expect.stringMatching(/alt is 101 chars \(max 100\) .* caption/)]);
  });

  it("flags img srcs that do not resolve to a dist file", () => {
    const r = run(
      [
        page(
          "post/index.html",
          `<img src="./missing.png" alt="x" width="1" height="1">
         <img src="/outside.png" alt="y" width="1" height="1">
         <img src="ok.png" alt="z" width="1" height="1">`,
          { path: "/post/" },
        ),
      ],
      ["post/ok.png"],
    );
    expect(r.errors).toEqual([
      expect.stringMatching(/missing\.png.*does not resolve to a file in dist\/ .* not processed/),
      expect.stringMatching(/outside\.png.*outside the base/),
    ]);
  });

  it("flags missing SEO essentials", () => {
    const r = checkDist({
      pages: [{ file: "x/index.html", html: `<html><head></head><body></body></html>` }],
      files: ["x/index.html", "x/index.md"],
      base: BASE,
      site: SITE,
      llmsTxt: llmsFor(["x/index.html"]),
    });
    expect(r.errors.map((e) => e.split(" → ")[0])).toEqual([
      "x/index.html: missing <title>",
      "x/index.html: missing meta description",
      'x/index.html: canonical "undefined" is not under https://example.test/blog/',
      "x/index.html: missing og:image",
      'x/index.html: 0 <link rel="alternate" type="text/markdown"> in <head> (expected 1)',
    ]);
    for (const e of r.errors) expect(e).toContain(" → ");
  });

  it("flags a noindex page that still claims a canonical", () => {
    const r = run([page("resume/index.html", "", { head: NOINDEX })]);
    expect(r.errors[0]).toMatch(/noindex but still declares canonical .* → drop the canonical/);
  });

  it("flags a page with no Markdown copy", () => {
    const r = run([page("projects/orch/index.html", "")], [], {
      noCopy: "projects/orch/index.html",
    });
    expect(r.errors).toEqual([
      expect.stringContaining(
        "projects/orch/index.html: no Markdown copy at projects/orch/index.md → ",
      ),
    ]);
  });

  it("flags a page with no text/markdown alternate link, two of them, or one that points elsewhere", () => {
    const link = mdLinkTag("a/index.html");
    const r = run([
      page("a/index.html", "", { mdLink: false }),
      page("b/index.html", "", { head: link }),
      page("museum/demo.html", "", { mdLink: "/blog/museum/index.md" }),
      page("c/index.html", "", { mdLink: "/c/index.md" }),
    ]);
    expect(r.errors).toEqual([
      expect.stringContaining('a/index.html: 0 <link rel="alternate" type="text/markdown"> in'),
      expect.stringContaining('b/index.html: 2 <link rel="alternate" type="text/markdown"> in'),
      expect.stringContaining(
        'museum/demo.html: text/markdown alternate link "/blog/museum/index.md" is not this page\'s copy → it must be "/blog/museum/demo.md"',
      ),
      expect.stringContaining('c/index.html: text/markdown alternate link "/c/index.md" is not'),
    ]);
    for (const e of r.errors) expect(e).toContain(" → ");
  });

  it("flags a page that llms.txt does not list", () => {
    const r = run([page("index.html", ""), page("series/x/index.html", "")], [], {
      unlisted: "series/x/index.html",
    });
    expect(r.errors).toEqual([
      expect.stringContaining(
        "series/x/index.html: https://example.test/blog/series/x/index.md is not linked from llms.txt → ",
      ),
    ]);
  });

  it("asks nothing agent-readable of 404.html", () => {
    const r = checkDist({
      pages: [page("404.html", "", { canonical: false, head: NOINDEX })],
      files: ["404.html"],
      base: BASE,
      site: SITE,
      llmsTxt: "",
    });
    expect(r.errors).toEqual([]);
  });

  it("flags admin output", () => {
    const r = run([page("index.html", "")], ["admin/index.html"]);
    expect(r.errors[0]).toMatch(/admin\/index\.html: dev-only admin output/);
  });
});

describe("hoistBodyStyles", () => {
  it("moves body styles to the end of head, in order, leaving svg styles alone", () => {
    const html = `<html><head><title>t</title></head><body><div><style>.a{}</style></div><svg><style>.s{}</style></svg><style>.b{}</style></body></html>`;
    expect(hoistBodyStyles(html)).toBe(
      `<html><head><title>t</title><style>.a{}</style><style>.b{}</style></head><body><div></div><svg><style>.s{}</style></svg></body></html>`,
    );
    expect(hoistBodyStyles("<p>no head</p>")).toBe("<p>no head</p>");
  });
});

describe("collectExternalLinks", () => {
  it("collects http(s) hrefs with the files using them, skipping internal links", () => {
    const pages = [
      {
        file: "a/index.html",
        html: '<a href="https://x.example/p">x</a><a href="/blog/b/">in</a>',
      },
      { file: "b/index.html", html: '<a href="https://x.example/p">x again</a>' },
    ];
    const map = collectExternalLinks(pages);
    expect(map.get("https://x.example/p")).toEqual(["a/index.html", "b/index.html"]);
    expect(map.size).toBe(1);
  });
});
