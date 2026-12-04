import { moduleSchema, modules, type AcademyModule } from "./content";
import { projectVersions } from "./project";
import { academyAreas, academySections } from "./navigation";

export const modulePath = (module: AcademyModule) => `/learn/${module.domain}/${module.slug}`;
export const moduleId = (module: AcademyModule) => `module:${module.slug}`;

export function orderModules(input: readonly AcademyModule[]): AcademyModule[] {
  const bySlug = new Map(input.map((module) => [module.slug, module]));
  if (bySlug.size !== input.length) throw new Error("Duplicate module slug");
  const active = new Set<string>();
  const visited = new Set<string>();
  const ordered: AcademyModule[] = [];
  function visit(module: AcademyModule) {
    if (active.has(module.slug)) throw new Error(`Circular prerequisite at ${module.slug}`);
    if (visited.has(module.slug)) return;
    active.add(module.slug);
    for (const requirement of new Set(module.requires)) {
      const prerequisite = bySlug.get(requirement);
      if (!prerequisite) throw new Error(`Unknown prerequisite ${requirement} for ${module.slug}`);
      if (prerequisite.level > module.level) throw new Error(`Higher-level prerequisite for ${module.slug}`);
      visit(prerequisite);
    }
    active.delete(module.slug);
    visited.add(module.slug);
    ordered.push(module);
  }
  input.forEach(visit);
  return ordered;
}

export function validateAcademy(conceptIds: ReadonlySet<string>) {
  const parsed = modules.map((module) => moduleSchema.parse(module));
  orderModules(parsed);
  for (const lesson of parsed) {
    if (lesson.concept && !conceptIds.has(lesson.concept)) {
      throw new Error(`Unknown concept ${lesson.concept} for ${lesson.slug}`);
    }
    if (lesson.project && !projectVersions.some(({ slug }) => slug === lesson.project)) {
      throw new Error(`Unknown project milestone ${lesson.project} for ${lesson.slug}`);
    }
    if (new Set(lesson.requires).size !== lesson.requires.length) {
      throw new Error(`Repeated prerequisite for ${lesson.slug}`);
    }
  }
  const paths = academyPages().map(({ path }) => path);
  if (new Set(paths).size !== paths.length) throw new Error("Duplicate academy route");
}

export const orderedModules = orderModules(modules);
export const moduleBySlug = new Map(modules.map((module) => [module.slug, module]));
export const learningDomains = [...new Set(modules.map(({ domain }) => domain))];

const domainNames: Record<string, string> = { sql: "SQL", pyspark: "PySpark", "delta-lake": "Delta Lake" };
export function domainName(domain: string) {
  return domainNames[domain] ?? domain.replaceAll("-", " ").replace(/^./, (initial) => initial.toUpperCase());
}

export function academyPages(): { path: string; title: string; href?: string }[] {
  return [
    ...academyAreas.map(({ slug, title }) => ({ path: `/${slug}`, title })),
    ...academySections,
    ...learningDomains.map((domain) => ({ path: `/learn/${domain}`, title: domainName(domain) })),
    ...modules.map((module) => ({ path: modulePath(module), title: module.title })),
    ...projectVersions.map(({ slug, title }) => ({ path: `/build/project/versions/${slug}`, title: `${slug.toUpperCase()} · ${title}` })),
  ];
}
