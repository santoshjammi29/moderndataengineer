import { snapshotIncident } from "./incident";
import { orderedModules, moduleId, modulePath } from "./graph";
import { projectVersions, runnableVersions } from "./project";

export const academySearchEntries = [
  ...orderedModules.map((module) => ({
    id: moduleId(module), title: module.title, page: "Academy lessons",
    href: modulePath(module), badge: `Lesson · L${module.level}`,
    summary: module.summary, body: `${module.summary} ${module.objective} ${module.failure}`,
    tags: [module.domain, module.slug, module.project || ""],
    aliases: module.slug === "shuffle-memory-diagnostics"
      ? ["spark oom", "spark out of memory", "spark driver oom", "spark executor oom", "driver oom", "executor oom"]
      : [],
  })),
  ...projectVersions.map((version) => ({
    id: `project:${version.slug}`, title: `${version.slug.toUpperCase()} · ${version.title}`, page: "Banking project",
    href: `/build/project/versions/${version.slug}`,
    badge: runnableVersions.has(version.slug) ? "Runnable locally" : "Planned milestone",
    summary: version.summary, body: version.summary,
    tags: ["banking project", "enterprise banking data intelligence platform", version.slug, version.title],
  })),
  {
    id: snapshotIncident.id, title: snapshotIncident.title, page: "Incident laboratory",
    href: snapshotIncident.path, badge: "Locally reproducible incident",
    summary: snapshotIncident.summary, body: snapshotIncident.evidence.join(" "),
    tags: ["rollback", "foreign key", "reconciliation", "integrity error", "v02"],
  },
];
