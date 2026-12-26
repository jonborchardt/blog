/**
 * Machine-readable exports (llmstxt.org): a Markdown copy of every page and llms.txt, the index of
 * those copies. Posts are served as their raw MDX at /<slug>/index.md (`postMarkdown`, endpoint in
 * src/pages/). Every other page has no Markdown source, so the `check-dist` integration converts
 * its built HTML (`pageMarkdown`), links the copy from the page's head (`withMarkdownLink`) and
 * writes llms.txt (`llmsTxt`) after `astro build`. Pure builders.
 *
 * Imports are relative and free of `astro:` modules: the integration loads this file while Astro
 * reads its config, before aliases and virtual modules exist.
 */
import { JSDOM } from "jsdom";
import type { Post } from "@/lib/posts";
import { absoluteUrl } from "./url";
import { isoDate } from "./dates";
import { site } from "../config/site";

type PostLike = Pick<Post, "id" | "body" | "data">;

/** The post's raw MDX body under a small header (title, description, date, canonical URL). */
export function postMarkdown(post: PostLike): string {
  // Same value as postPath in posts.ts, which cannot be imported here (it needs astro:content).
  const canonical = absoluteUrl(`/${post.data.slug ?? post.id}/`, site.url);
  return [
    `# ${post.data.title}`,
    "",
    `> ${post.data.description}`,
    "",
    `Published ${isoDate(post.data.publishedAt)} · ${canonical}`,
    "",
    // The page's hero is the player; markdown has none, so link the video.
    ...(post.data.heroVideo
      ? [`Video: https://www.youtube.com/watch?v=${post.data.heroVideo.youtube}`, ""]
      : []),
    (post.body ?? "").trim(),
    "",
  ].join("\n");
}

/** A built HTML page: path relative to dist ("projects/orch/index.html") and its markup. */
export interface BuiltPage {
  file: string;
  html: string;
}

/** 404.html is the one page with no copy: an error document has no URL of its own to list. */
export const hasMarkdownCopy = (file: string): boolean => file !== "404.html";

/** The copy sits beside the page: same path, `.md` for `.html`. */
export const markdownFile = (file: string): string => file.replace(/\.html$/, ".md");

/** Public URL of a dist file under `origin` (site + base, no trailing slash). */
export const pageUrl = (file: string, origin: string): string =>
  `${origin}/${file.replace(/index\.html$/, "")}`;

const meta = (doc: Document, selector: string): string =>
  doc.querySelector(selector)?.getAttribute("content")?.trim() ?? "";

/** og:title is the bare title; <title> carries the site-name suffix on section pages. */
const pageTitle = (doc: Document): string =>
  meta(doc, "meta[property='og:title']") || (doc.querySelector("title")?.textContent ?? "").trim();

const pageDescription = (doc: Document): string => meta(doc, "meta[name=description]");

const DROPPED = new Set(["script", "style", "svg", "noscript", "template", "iframe"]);
const INLINE = new Set(
  "a abbr b br cite code em i img kbd label mark picture q s small source span strong sub sup time u button".split(
    " ",
  ),
);

const squash = (s: string) => s.replace(/\s+/g, " ");
const indent = (s: string, by: string) => s.replace(/\n(?!\n)/g, `\n${by}`);

/**
 * Markdown copy of a built page: title, description and URL, then the content of <main> (the
 * whole <body> where a page has no <main>). Covers what the site's pages use: headings,
 * paragraphs, lists, links, code, quotes, simple tables, images as their alt text. Scripts,
 * styles, drawings and anything aria-hidden are dropped.
 */
export function pageMarkdown(html: string, url: string): string {
  const doc = new JSDOM(html).window.document;

  const skip = (el: Element) =>
    DROPPED.has(el.localName) ||
    el.getAttribute("aria-hidden") === "true" ||
    el.hasAttribute("hidden");

  const inline = (node: Node): string => {
    if (node.nodeType === 3) return squash(node.textContent ?? "").replace(/</g, "\\<");
    if (node.nodeType !== 1) return "";
    const el = node as Element;
    if (skip(el)) return " ";
    if (el.localName === "br") return "\n";
    if (el.localName === "img") {
      // A light and a dark file of one picture sit side by side with the same alt: say it once.
      const before = el.previousElementSibling;
      const alt = el.getAttribute("alt") ?? "";
      return before?.localName === "img" && before.getAttribute("alt") === alt ? "" : squash(alt);
    }
    if (el.localName === "code") return el.textContent ? `\`${squash(el.textContent)}\`` : "";
    // A block inside a link (a card's heading and blurb) still needs a space between its parts,
    // and so do two elements with nothing between them (a date, then a read time).
    const pad = INLINE.has(el.localName) ? "" : " ";
    const kids = [...el.childNodes];
    const abuts = (k: Node) => k.nodeType === 1 && k.previousSibling?.nodeType === 1;
    const text = pad + kids.map((k) => (abuts(k) ? " " : "") + inline(k)).join("") + pad;
    if (!text.trim()) return text && " ";
    const wrap = (mark: string) => text.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${mark}$2${mark}$3`);
    if (el.localName === "strong" || el.localName === "b") return wrap("**");
    if (el.localName === "em" || el.localName === "i") return wrap("*");
    const target = el.localName === "a" ? (el.getAttribute("href") ?? "") : "";
    if (!target || target.startsWith("#") || target.startsWith("javascript:")) return text;
    return `[${squash(text).trim()}](${new URL(target, url).href})`;
  };

  const blocks = (parent: Node): string[] => {
    const out: string[] = [];
    let run = "";
    const flush = () => {
      const text = run
        .split("\n")
        .map((line) => squash(line).trim())
        .filter(Boolean)
        .join("\n");
      if (text) out.push(text);
      run = "";
    };
    for (const node of parent.childNodes) {
      const el = node.nodeType === 1 ? (node as Element) : undefined;
      if (!el || INLINE.has(el.localName)) {
        run += (el && node.previousSibling?.nodeType === 1 ? " " : "") + inline(node);
        continue;
      }
      flush();
      if (skip(el)) continue;
      const tag = el.localName;
      if (/^h[1-6]$/.test(tag)) {
        const text = squash(inline(el)).trim();
        if (text) out.push(`${"#".repeat(Number(tag[1]))} ${text}`);
      } else if (tag === "pre" || el.classList.contains("code-card")) {
        // code-card is the site's block of commands: one <p> per line, or a single line of text.
        const rows = tag === "pre" ? [] : [...el.children].filter((c) => c.localName === "p");
        const lines = rows.length ? rows : [el];
        const code = lines.map((l) => (l.textContent ?? "").replace(/\n+$/, "")).join("\n");
        const fence = code.includes("```") ? "````" : "```";
        out.push(`${fence}${el.getAttribute("data-language") ?? ""}\n${code}\n${fence}`);
      } else if (tag === "ul" || tag === "ol") {
        const items = [...el.children]
          .filter((li) => li.localName === "li")
          .map((li, i) => {
            const mark = tag === "ol" ? `${i + 1}. ` : "- ";
            return mark + indent(blocks(li).join("\n"), " ".repeat(mark.length));
          });
        if (items.length) out.push(items.join("\n"));
      } else if (tag === "blockquote") {
        const quoted = blocks(el).join("\n\n");
        if (quoted) out.push(quoted.replace(/^(?=.)/gm, "> ").replace(/^$/gm, ">"));
      } else if (tag === "table") {
        const rows = [...el.querySelectorAll("tr")].map(
          (tr) =>
            `| ${[...tr.children].map((c) => squash(inline(c)).trim().replace(/\|/g, "\\|")).join(" | ")} |`,
        );
        if (rows.length) {
          const columns = el.querySelector("tr")!.children.length;
          rows.splice(1, 0, `|${" --- |".repeat(columns)}`);
          out.push(rows.join("\n"));
        }
      } else if (tag === "hr") {
        out.push("---");
      } else {
        out.push(...blocks(el));
      }
    }
    flush();
    return out;
  };

  const description = pageDescription(doc);
  const root = doc.querySelector("main") ?? doc.body;
  return [
    `# ${pageTitle(doc)}`,
    ...(description ? [`> ${description}`] : []),
    url,
    ...(root ? blocks(root) : []),
  ]
    .join("\n\n")
    .concat("\n");
}

/**
 * Point a page at its Markdown copy from its head. `href` is root-relative and base-prefixed.
 * A page that already has such a link (a second run) is returned unchanged.
 */
export function withMarkdownLink(html: string, href: string): string {
  if (/<link\b[^>]*type=["']text\/markdown["']/i.test(html)) return html;
  return html.replace(
    /<\/head>/i,
    () => `<link rel="alternate" type="text/markdown" href="${href}"></head>`,
  );
}

const SECTIONS = ["Posts", "Site", "Series", "Projects", "Optional"] as const;

/** Museum demos are skippable context (llmstxt.org's "Optional"); a new page type lands in Site. */
function sectionOf(file: string, doc: Document): (typeof SECTIONS)[number] {
  if (file.startsWith("museum/")) return "Optional";
  if (file.startsWith("projects/")) return "Projects";
  if (file.startsWith("series/")) return "Series";
  return meta(doc, "meta[property='og:type']") === "article" ? "Posts" : "Site";
}

/**
 * llms.txt: site name and description, then one section per kind of page, each line linking to
 * the page's Markdown copy. Posts are newest first, the other sections in path order.
 */
export function llmsTxt(pages: BuiltPage[], origin: string): string {
  const sections = new Map<string, { key: string; line: string }[]>();
  for (const { file, html } of pages) {
    if (!hasMarkdownCopy(file)) continue;
    const doc = new JSDOM(html).window.document;
    const section = sectionOf(file, doc);
    const description = pageDescription(doc);
    const published = meta(doc, "meta[property='article:published_time']");
    sections.set(section, [
      ...(sections.get(section) ?? []),
      {
        key: `${published} ${file}`,
        line: `- [${pageTitle(doc)}](${origin}/${markdownFile(file)})${description ? `: ${description}` : ""}`,
      },
    ]);
  }
  const body = SECTIONS.filter((name) => sections.has(name)).map((name) => {
    const items = sections.get(name)!.sort((a, b) => (a.key < b.key ? -1 : 1));
    if (name === "Posts") items.reverse();
    return `## ${name}\n\n${items.map((i) => i.line).join("\n")}\n`;
  });
  return [`# ${site.name}\n`, `> ${site.description}\n`, ...body].join("\n");
}
