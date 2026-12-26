// @vitest-environment node
import { describe, expect, it } from "vitest";
import { llmsTxt, pageMarkdown, postMarkdown, withMarkdownLink } from "./llms";

const post = (over: Record<string, unknown> = {}) =>
  ({
    id: "my-post",
    body: "import X from './x.tsx';\n\nHello **world**.",
    data: {
      title: "My Post",
      description: "A post about things that are between 40 and 160 characters long.",
      publishedAt: new Date("2026-01-05"),
      tags: [],
      draft: false,
      ...over,
    },
  }) as never;

describe("postMarkdown", () => {
  it("prefixes title, description, date and canonical URL, then the raw body", () => {
    const md = postMarkdown(post());
    expect(md).toContain("# My Post");
    expect(md).toContain("> A post about things");
    expect(md).toContain("Published 2026-01-05");
    expect(md).toContain("https://jonborchardt.github.io/my-post/");
    expect(md).toContain("Hello **world**.");
    expect(md).not.toContain("Video:");
  });

  it("links the video when the hero is a player", () => {
    const md = postMarkdown(post({ heroVideo: { youtube: "abcdefghijk", title: "t" } }));
    expect(md).toContain("Video: https://www.youtube.com/watch?v=abcdefghijk");
  });
});

const ORIGIN = "https://example.test/blog";

const html = (
  body: string,
  { title = "Orch", og = true, head = "" }: { title?: string; og?: boolean; head?: string } = {},
) =>
  `<!doctype html><html><head><title>${title} · Always Shippable</title>
  <meta name="description" content="What ${title} is.">
  ${og ? `<meta property="og:title" content="${title}">` : ""}${head}</head>
  <body><header><a href="/blog/">Home</a></header>${body}<footer>Legal</footer></body></html>`;

describe("pageMarkdown", () => {
  const url = `${ORIGIN}/projects/orch/`;

  it("starts with the title, the description and the page URL, even for an empty page", () => {
    expect(pageMarkdown(html("<main></main>"), url)).toBe(`# Orch\n\n> What Orch is.\n\n${url}\n`);
    expect(pageMarkdown(html("<main></main>", { og: false }), url)).toMatch(
      /^# Orch · Always Shippable\n/,
    );
  });

  it("turns headings, paragraphs, links, lists and code blocks into Markdown", () => {
    const md = pageMarkdown(
      html(`<main>
        <h1>Orch</h1>
        <section><h2 id="how">How it <em>works</em></h2>
          <p>Read <a href="/blog/series/orch/">the series</a>, the
            <a href="../">list</a> or <a href="https://github.com/x/orch">the code</a>;
            run <code>orch ticket add</code>. <strong>Really.</strong></p>
          <ul><li>One</li><li><p>Two</p><ol><li>Nested</li></ol></li></ul>
          <pre data-language="sh"><code><span>orch ticket add</span>\n<span>orch verify</span>\n</code></pre>
          <img src="x.png" alt="A drawn queue" width="1" height="1">
          <blockquote><p>Plan held.</p></blockquote>
          <table><tr><th>Tool</th><th>Gate</th></tr><tr><td>orch</td><td>yes</td></tr></table>
        </section></main>`),
      url,
    );
    expect(md.split("\n\n").slice(3)).toEqual([
      "# Orch",
      "## How it *works*",
      `Read [the series](https://example.test/blog/series/orch/), the [list](${ORIGIN}/projects/) or [the code](https://github.com/x/orch); run \`orch ticket add\`. **Really.**`,
      "- One\n- Two\n  1. Nested",
      "```sh\norch ticket add\norch verify\n```",
      "A drawn queue",
      "> Plan held.",
      "| Tool | Gate |\n| --- | --- |\n| orch | yes |\n",
    ]);
  });

  it("drops tags, scripts, styles, drawings and the site header and footer", () => {
    const md = pageMarkdown(
      html(`<main><p>Kept <span class="x">text</span> with a &lt;b&gt; in it.</p>
        <script>var gone = 1;</script><style>.gone{}</style>
        <svg><title>gone drawing</title><text>gone label</text></svg>
        <span aria-hidden="true">gone mark</span>
        <a href="/blog/a/"><h3>Card</h3><p>Blurb</p></a></main>`),
      url,
    );
    expect(md).toContain("Kept text with a \\<b> in it.");
    expect(md).toContain("[Card Blurb](https://example.test/blog/a/)");
    expect(md).not.toMatch(/gone|Home|Legal|(?<!\\)<[a-z/]/);
  });

  it("fences a code-card, names a light and dark image pair once, and spaces abutting parts", () => {
    const md = pageMarkdown(
      html(`<main>
        <span><img src="l.svg" alt="orch" class="dark:hidden"><img src="d.svg" alt="orch"></span>
        <div><time>Aug 19, 2026</time><span aria-hidden="true">·</span><span>7 min read</span></div>
        <div class="code-card"><p># needs Node.js</p><p>orch ticket add "Fix it"</p></div>
        <p class="code-card">orch doctor</p></main>`),
      url,
    );
    expect(md.split("\n\n").slice(3)).toEqual([
      "orch",
      "Aug 19, 2026 7 min read",
      '```\n# needs Node.js\norch ticket add "Fix it"\n```',
      "```\norch doctor\n```\n",
    ]);
  });

  it("reads the whole body of a page with no main element", () => {
    const md = pageMarkdown(
      `<html><head><title>Demo</title></head><body><h1>Demo</h1><div id="chart"></div></body></html>`,
      `${ORIGIN}/museum/d3demo/webSpike.html`,
    );
    expect(md).toBe(`# Demo\n\n${ORIGIN}/museum/d3demo/webSpike.html\n\n# Demo\n`);
  });
});

describe("withMarkdownLink", () => {
  it("adds the link once, at the end of head, and leaves a second run unchanged", () => {
    const once = withMarkdownLink(html("<main></main>"), "/blog/projects/orch/index.md");
    expect(once).toContain(
      `<link rel="alternate" type="text/markdown" href="/blog/projects/orch/index.md"></head>`,
    );
    expect(withMarkdownLink(once, "/blog/projects/orch/index.md")).toBe(once);
    expect(once.match(/text\/markdown/g)).toHaveLength(1);
    expect(withMarkdownLink("<p>no head</p>", "/blog/x.md")).toBe("<p>no head</p>");
  });
});

describe("llmsTxt", () => {
  const article = (date: string) =>
    `<meta property="og:type" content="article"><meta property="article:published_time" content="${date}">`;
  const pages = [
    { file: "404.html", html: html("", { title: "Not found" }) },
    { file: "museum/d3demo/webSpike.html", html: html("", { title: "Web spike" }) },
    { file: "projects/orch/index.html", html: html("") },
    { file: "series/index.html", html: html("", { title: "Series" }) },
    { file: "old-post/index.html", html: html("", { title: "Old", head: article("2026-01-05") }) },
    { file: "new-post/index.html", html: html("", { title: "New", head: article("2026-03-01") }) },
    { file: "index.html", html: html("", { title: "Always Shippable" }) },
    { file: "about/index.html", html: html("", { title: "About" }) },
  ];

  it("lists every page but 404 under its section, each linking its Markdown copy", () => {
    const txt = llmsTxt(pages, ORIGIN);
    expect(txt).toMatch(/^# Always Shippable\n\n> I build things .*\n\n## Posts\n\n- \[/);
    expect(txt.split("\n").filter((l) => l && !l.startsWith(">") && !l.startsWith("# "))).toEqual([
      "## Posts",
      `- [New](${ORIGIN}/new-post/index.md): What New is.`,
      `- [Old](${ORIGIN}/old-post/index.md): What Old is.`,
      "## Site",
      `- [About](${ORIGIN}/about/index.md): What About is.`,
      `- [Always Shippable](${ORIGIN}/index.md): What Always Shippable is.`,
      "## Series",
      `- [Series](${ORIGIN}/series/index.md): What Series is.`,
      "## Projects",
      `- [Orch](${ORIGIN}/projects/orch/index.md): What Orch is.`,
      "## Optional",
      `- [Web spike](${ORIGIN}/museum/d3demo/webSpike.md): What Web spike is.`,
    ]);
    expect(txt.endsWith(".\n")).toBe(true);
  });

  it("omits a section with no page", () => {
    expect(llmsTxt(pages.slice(2, 3), ORIGIN)).not.toMatch(/## (Posts|Site|Series|Optional)/);
  });
});
