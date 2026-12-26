import type { ImageMetadata } from "astro";
import { z } from "astro/zod";
import { projects, type ProjectId } from "@/config/projects";
import { SERIES_IDS, type SeriesId } from "@/config/series";
import { getSeriesPosts } from "@/lib/posts";
import { SLUG_PATTERN } from "@/lib/reserved-slugs";

// alt ≤ 100: the dist check's limit for every <img>, caught here before a two-minute build.
const imageRef = z.object({ src: z.string().min(1), alt: z.string().min(1).max(100) });

export const projectSchema = z.object({
  id: z.string().regex(SLUG_PATTERN, "project ids are kebab-case"),
  name: z.string().min(1),
  /** One line under the name in listings. */
  tagline: z.string().min(1).max(60),
  /** Meta description of the project page. */
  description: z.string().min(40).max(160),
  logo: z
    .object({
      light: z.string().min(1),
      dark: z.string().min(1),
      width: z.number().positive(),
      height: z.number().positive(),
    })
    .optional(),
  /** The project's own wordless mark (square), light and dark file. */
  icon: z.object({ light: z.string().min(1), dark: z.string().min(1) }).optional(),
  hero: imageRef,
  github: z.url({ protocol: /^https$/ }),
  youtube: z.url({ protocol: /^https$/ }).optional(),
  /** The series about the project itself: how it works and how it was built. */
  series: z.enum(SERIES_IDS).optional(),
  /** A second series of things made with the project (strudel-bench: its songs). */
  madeWith: z.enum(SERIES_IDS).optional(),
});
export type Project = z.infer<typeof projectSchema>;
export type ProjectRegistry = readonly Project[];

export const projectPath = (id: string): string => `/projects/${id}/`;

const assetImages = import.meta.glob<ImageMetadata>("/src/assets/projects/**/*.{png,svg}", {
  eager: true,
  import: "default",
});
const asset = (path: string): ImageMetadata | undefined => assetImages[`/src/assets/${path}`];

/**
 * Registry checks, run by every page that shows a project so an invalid registry fails the build.
 * `images` is injectable for tests; pages use the real src/assets/projects/ files.
 */
export function validateProjects(
  list: readonly unknown[],
  images: (path: string) => Pick<ImageMetadata, "width" | "height"> | undefined = asset,
): void {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const parsed = projectSchema.safeParse(raw);
    if (!parsed.success) {
      const id = (raw as { id?: unknown })?.id ?? "?";
      for (const issue of parsed.error.issues)
        errors.push(
          `project "${id}": ${issue.path.join(".")} ${issue.message} → fix it in src/config/projects.ts`,
        );
      continue;
    }
    const p = parsed.data;
    if (seen.has(p.id))
      errors.push(`project "${p.id}": duplicate id → give each project a unique id`);
    seen.add(p.id);
    const hero = images(p.hero.src);
    if (!hero)
      errors.push(
        `project "${p.id}": hero "${p.hero.src}" not found under src/assets/ → draw src/assets/projects/${p.id}.svg and run npm run render-hero -- projects/${p.id}`,
      );
    else if (hero.width * 2 !== hero.height * 5)
      errors.push(
        `project "${p.id}": hero is ${hero.width}x${hero.height}, not 2.5:1 → render it at 1500x600`,
      );
    for (const [kind, set] of [
      ["logo", p.logo],
      ["icon", p.icon],
    ] as const)
      for (const file of set ? [set.light, set.dark] : [])
        if (!images(file))
          errors.push(
            `project "${p.id}": ${kind} "${file}" not found under src/assets/ → add the file or fix the path`,
          );
  }
  if (errors.length) throw new Error(`Invalid project registry:\n- ${errors.join("\n- ")}`);
}

export function getProjects(): readonly Project[] {
  validateProjects(projects);
  return projects;
}

export function getProject(id: ProjectId): Project {
  return getProjects().find((p) => p.id === id)!;
}

export const projectsForSeries = (id: SeriesId): Project[] =>
  getProjects().filter((p) => p.series === id || p.madeWith === id);

export function projectHero(p: Project): { src: ImageMetadata; alt: string } {
  return { src: asset(p.hero.src)!, alt: p.hero.alt };
}

export function projectLogo(p: Project) {
  if (!p.logo) return undefined;
  return { ...p.logo, light: asset(p.logo.light)!, dark: asset(p.logo.dark)! };
}

export function projectIcon(p: Project) {
  return p.icon && { light: asset(p.icon.light)!, dark: asset(p.icon.dark)! };
}

/** A project links a series only once that series has a post in this build (drafts: dev only). */
export async function projectSeries(
  p: Project,
  key: "series" | "madeWith" = "series",
): Promise<SeriesId | undefined> {
  const id = p[key];
  return id && (await getSeriesPosts(id)).length ? id : undefined;
}
