// @vitest-environment node
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { projects } from "@/config/projects";
import { validateProjects } from "./projects";

const valid = {
  id: "thing",
  name: "Thing",
  tagline: "It does a thing.",
  description: "A project used only by this test, long enough to pass the length check.",
  hero: { src: "projects/thing.png", alt: "A thing" },
  github: "https://github.com/example/thing",
};
const images = (path: string) =>
  path.endsWith("missing.png")
    ? undefined
    : path.endsWith("square.png")
      ? { width: 600, height: 600 }
      : { width: 1500, height: 600 };

describe("validateProjects", () => {
  it("accepts the real registry", () => {
    expect(() => validateProjects(projects)).not.toThrow();
  });

  it("rejects duplicate ids", () => {
    expect(() => validateProjects([valid, valid], images)).toThrow(/duplicate id/);
  });

  it("rejects an unknown series", () => {
    expect(() => validateProjects([{ ...valid, series: "nope" }], images)).toThrow(/series/);
  });

  it("rejects a missing hero and one that is not 2.5:1", () => {
    const hero = (src: string) => [{ ...valid, hero: { src, alt: "x" } }];
    expect(() => validateProjects(hero("projects/missing.png"), images)).toThrow(/not found/);
    expect(() => validateProjects(hero("projects/square.png"), images)).toThrow(/not 2\.5:1/);
  });

  it("rejects a logo whose file is missing", () => {
    const logo = { light: "projects/missing.png", dark: "a.svg", width: 2, height: 1 };
    expect(() => validateProjects([{ ...valid, logo }], images)).toThrow(/logo/);
    const icon = { light: "a.svg", dark: "projects/missing.png" };
    expect(() => validateProjects([{ ...valid, icon }], images)).toThrow(/icon/);
  });
});

describe("project pages", () => {
  it("has exactly one hand-built page per registry id", () => {
    const pages = readdirSync("src/pages/projects")
      .filter((f) => f !== "index.astro")
      .map((f) => f.replace(/\.astro$/, ""));
    expect(pages.sort()).toEqual(projects.map((p) => p.id).sort());
  });
});
