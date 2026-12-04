import Link from "next/link";
import { snapshotIncident } from "@/academy/incident";
import concepts from "@/data/json/data_concepts.json";
import { levels, type AcademyModule } from "@/academy/content";
import { academyAreas, academySections } from "@/academy/navigation";
import { domainName, learningDomains, moduleBySlug, moduleId, modulePath, orderedModules } from "@/academy/graph";
import { bankingLabsSource, bankingSource, projectVersions, runnableVersions } from "@/academy/project";
import { LearningPlan, ModuleEvidencePanel, ProjectEvidence, StartingPoint } from "./learner.client";

const heading = "text-2xl font-semibold tracking-tight";
const link = "font-medium text-primary underline underline-offset-4";
const body = "space-y-8";
const panel = "space-y-3 rounded-lg border border-border bg-card p-5";
const conceptsById = new Map(concepts.map(({ id, term }) => [id, term]));

const learnerModules = orderedModules.map((module) => ({
  id: moduleId(module), title: module.title, href: modulePath(module), level: module.level,
  objective: module.objective, practice: module.activity,
  projectHref: module.project ? `/build/project/versions/${module.project}` : undefined,
  requires: module.requires.map((slug) => {
    const required = moduleBySlug.get(slug)!;
    return { id: moduleId(required), href: modulePath(required), title: required.title };
  }),
}));

function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <header className="max-w-3xl space-y-3">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {description && <p className="text-base text-muted-foreground sm:text-lg">{description}</p>}
    </header>
  );
}

export function AcademyHome() {
  return (
    <div className={body}>
      <PageTitle title="Modern Data Engineer" description="Learn data engineering in prerequisite order, apply it to a synthetic banking platform, and verify what you can do." />
      <nav aria-label="Study workspace" className="flex flex-wrap gap-x-6 gap-y-3">
        <Link className={link} href="/learn/knowledge-map">Knowledge map</Link>
        <Link className={link} href="/build/project">Banking project</Link>
        <Link className={link} href="/search-topics">Search all content</Link>
      </nav>
      <LearningPlan modules={learnerModules} showEvidence />
      <section className="space-y-4" aria-labelledby="academy-areas">
        <h2 className={heading} id="academy-areas">Academy areas</h2>
        <ul className="grid gap-x-6 divide-y divide-border sm:grid-cols-2">
          {academyAreas.map((area) => (
            <li key={area.slug} className="space-y-1 py-4">
              <Link className={link} href={`/${area.slug}`}>{area.title}</Link>
              <p className="text-sm text-muted-foreground">{area.summary}</p>
            </li>
          ))}
        </ul>
        <Link className={link} href="/catalogue">Open the original study workspace</Link>
      </section>
    </div>
  );
}

function ModuleList({ items, showPrerequisites = false }: { items: readonly AcademyModule[]; showPrerequisites?: boolean }) {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {items.map((module) => (
        <li key={module.slug} className="space-y-2 py-4">
          <p className="text-sm text-muted-foreground">L{module.level} · {domainName(module.domain)} · {module.minutes} min</p>
          <Link className={link} href={modulePath(module)}>{module.title}</Link>
          <p>{module.objective}</p>
          {showPrerequisites && module.requires.length > 0 && (
            <p className="text-sm">Requires {module.requires.map((slug) => {
              const required = moduleBySlug.get(slug)!;
              return <Link key={slug} className={`${link} mr-3`} href={modulePath(required)}>{required.title}</Link>;
            })}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

function Lesson({ module }: { module: AcademyModule }) {
  const successors = orderedModules.filter(({ requires }) => requires.includes(module.slug));
  const term = module.concept && conceptsById.get(module.concept);
  return (
    <article className="max-w-3xl space-y-7">
      <PageTitle title={module.title} description={module.summary} />
      <p className="text-sm text-muted-foreground">L{module.level} · {domainName(module.domain)} · {module.minutes} min</p>
      {module.requires.length > 0 && <section className="space-y-2">
        <h2 className={heading}>Prerequisites</h2>
        <ul className="space-y-1">{module.requires.map((slug) => {
          const required = moduleBySlug.get(slug)!;
          return <li key={slug}><Link className={link} href={modulePath(required)}>{required.title}</Link></li>;
        })}</ul>
      </section>}
      <section className="space-y-2">
        <h2 className={heading}>Learning objective</h2>
        <p>{module.objective}</p>
      </section>
      <section className="space-y-2">
        <h2 className={heading}>Implementation and verification</h2>
        <p>{module.method}</p>
        <p><Link className={link} href={module.activity.href}>{module.activity.title}</Link></p>
      </section>
      <section className="space-y-2">
        <h2 className={heading}>Failure modes</h2>
        <p>{module.failure}</p>
      </section>
      <ModuleEvidencePanel key={module.slug} id={moduleId(module)} check={module.check} />
      <section className="space-y-2">
        <h2 className={heading}>Related material</h2>
        <ul className="space-y-2">
          {module.project && <li><Link className={link} href={`/build/project/versions/${module.project}`}>Banking project {module.project.toUpperCase()}</Link></li>}
          {term && <li><Link className={link} href={`/concepts?view=glossary&term=${encodeURIComponent(term)}`}>{term} reference</Link></li>}
          <li><a className={link} href={module.source}>Official documentation</a></li>
          {successors.map((next) => <li key={next.slug}>Build on this module with <Link className={link} href={modulePath(next)}>{next.title}</Link></li>)}
        </ul>
      </section>
    </article>
  );
}

function Versions() {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {projectVersions.map(({ slug, title, summary }) => (
        <li key={slug} className="space-y-2 py-4">
          <p className="text-sm text-muted-foreground">{slug.toUpperCase()} · {runnableVersions.get(slug)?.mode ?? "Runnable locally"}</p>
          <Link className={link} href={`/build/project/versions/${slug}`}>{title}</Link>
          <p>{summary}</p>
        </li>
      ))}
    </ol>
  );
}

function ProjectVersion({ version }: { version: typeof projectVersions[number] }) {
  const implementation = runnableVersions.get(version.slug);
  const current = projectVersions.indexOf(version);
  const previous = projectVersions[current - 1];
  const next = projectVersions[current + 1];
  const lessons = orderedModules.filter(({ project }) => project === version.slug);
  return (
    <article className="max-w-3xl space-y-8">
      <PageTitle title={`${version.slug.toUpperCase()} · ${version.title}`} description={version.summary} />
      {implementation ? (
        <>
          <section className={panel}>
            <h2 className={heading}>Business context and architecture</h2>
            <p>{implementation.stakeholder}</p>
            <p>{implementation.change}</p>
            <p className="font-medium">{implementation.architecture}</p>
            <p>{implementation.decision}</p>
          </section>
          <section className="space-y-3">
            <h2 className={heading}>Run the project</h2>
            <p>Use Python 3.9 or newer in a fresh working directory with the downloaded script. Use only the generated synthetic data for these labs.</p>
            {(implementation.mode === "Spark" || implementation.mode === "Delta Lake") &&
              <p>Use Java 17 and Python 3.9–3.11 in a virtual environment. Set JAVA_HOME and use the same Python interpreter for the driver and workers.</p>}
            <div className="flex flex-wrap gap-4">
              <a className={link} href={bankingSource} download>Download banking.py</a>
              {current >= 3 && <a className={link} href={bankingLabsSource} download>Download banking_labs.py</a>}
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border bg-muted p-4 text-sm" tabIndex={0} aria-label="Terminal instructions"><code>{implementation.command}</code></pre>
            <p>{implementation.expected}</p>
          </section>
          <section className="space-y-3">
            <h2 className={heading}>Test and troubleshoot</h2>
            <p>{implementation.injection}</p>
            <p>{implementation.troubleshooting}</p>
            <p>{implementation.scale}</p>
            {implementation.production && <p>{implementation.production}</p>}
          </section>
          <section className={panel}>
            <h2 className={heading}>Acceptance and assessment</h2>
            <p>{implementation.acceptance}</p>
            <p>{implementation.assessment}</p>
            <p>Extension exercise. {implementation.extension}</p>
            <ProjectEvidence version={version.slug} />
          </section>
        </>
      ) : (
        <p className={panel}>Planned milestone. Follow the linked curriculum or choose a runnable version to work with the existing project code.</p>
      )}
      {version.slug === "v02" && <Link className={link} href={snapshotIncident.path}>Investigate a failed snapshot publication</Link>}
      {lessons.length > 0 && <section className="space-y-3"><h2 className={heading}>Linked curriculum</h2><ModuleList items={lessons} /></section>}
      <nav aria-label="Project versions" className="flex flex-wrap gap-4">
        {previous && <Link className={link} href={`/build/project/versions/${previous.slug}`}>Previous version {previous.slug.toUpperCase()}</Link>}
        <Link className={link} href="/build/project/versions">All versions</Link>
        {next && <Link className={link} href={`/build/project/versions/${next.slug}`}>Next version {next.slug.toUpperCase()}</Link>}
      </nav>
    </article>
  );
}

export function AcademyPage({ path, title, href }: { path: string; title: string; href?: string }) {
  const parts = path.slice(1).split("/");
  const area = academyAreas.find(({ slug }) => slug === parts[0])!;
  const lesson = orderedModules.find((module) => modulePath(module) === path);
  if (lesson) return <Lesson module={lesson} />;
  const version = parts.length === 4 && path.startsWith("/build/project/versions/") && projectVersions.find(({ slug }) => slug === parts[3]);
  if (version) return <ProjectVersion version={version} />;
  const root = parts.length === 1;
  const overview = path === "/build/project";
  const learningIndex = ["/learn/roadmap", "/learn/knowledge-map", "/assess/modules"].includes(path);
  const domain = parts[0] === "learn" && learningDomains.includes(parts[1]) ? parts[1] : undefined;
  const children = academySections.filter((section) => section.path.startsWith(`${path}/`));
  return (
    <div className={body}>
      <PageTitle title={title} description={root ? area.summary : overview ? academyAreas[1].summary : undefined} />
      {(path === "/learn/my-plan" || path === "/learn") && <LearningPlan modules={learnerModules} showEvidence={path === "/learn/my-plan"} />}
      {path === "/assess/diagnostic" && <StartingPoint />}
      {path === snapshotIncident.path && (
        <article className="max-w-3xl space-y-6">
          <p>{snapshotIncident.summary}</p>
          <section className={panel}>
            <h2 className={heading}>Observed evidence from the local fixture</h2>
            <ul className="list-disc space-y-2 pl-5">{snapshotIncident.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
            <p>Run from the repository root.</p>
            <pre className="overflow-x-auto text-sm" tabIndex={0} aria-label="Incident reproduction command"><code>{snapshotIncident.reproduction}</code></pre>
          </section>
          <section className={panel}>
            <h2 className={heading}>Diagnostic questions</h2>
            <ol className="list-decimal space-y-2 pl-5">{snapshotIncident.questions.map((item) => <li key={item}>{item}</li>)}</ol>
            <details className="space-y-3 pt-2">
              <summary className="cursor-pointer font-medium">Reveal analysis and recovery steps</summary>
              <p>{snapshotIncident.cause}</p>
              <p>{snapshotIncident.remediation}</p>
              <p>{snapshotIncident.prevention}</p>
            </details>
          </section>
          <Link className={link} href="/build/project/versions/v02">V02 project and acceptance tests</Link>
        </article>
      )}
      {path === "/practice/challenges" && (
        <div className="space-y-4">
          <section className={panel}>
            <h2 className={heading}>Reconcile a rejected transaction batch</h2>
            <p>Generate a transaction fixture with defects. Predict the disposition of each defect, run the Python processor, and reconcile totals by currency.</p>
            <details className="space-y-2"><summary className="cursor-pointer">Hint</summary><p>Validate required fields and event time before reserving the transaction ID. Use integer minor units for arithmetic.</p></details>
            <details className="space-y-2"><summary className="cursor-pointer">Expected result and solution</summary>
              <p>{runnableVersions.get("v01")!.expected}</p>
              <Link className={link} href="/build/project/versions/v01">See commands and source</Link>
            </details>
          </section>
          <section className={panel}>
            <h2 className={heading}>Protect a published snapshot</h2>
            <p>Use the V02 project to explain an integrity failure and show that readers still see the last valid snapshot.</p>
            <Link className={link} href={snapshotIncident.path}>Open incident challenge</Link>
          </section>
        </div>
      )}
      {path === "/learn/levels" && (
        <div className="space-y-5">
          <p>These levels describe curriculum competencies. Professional experience develops through work in real teams and systems.</p>
          {levels.map(([name, requirement], level) => (
            <section key={name} className={panel}>
              <h2 className={heading}>L{level} · {name}</h2>
              <p>{requirement}</p>
              <ModuleList items={orderedModules.filter((module) => module.level === level)} />
            </section>
          ))}
        </div>
      )}
      {(learningIndex || domain) && <ModuleList items={domain ? orderedModules.filter((module) => module.domain === domain) : orderedModules} showPrerequisites />}
      {path === "/learn" && (
        <section className="space-y-3"><h2 className={heading}>Learning domains</h2>
          <ul className="flex flex-wrap gap-4">{learningDomains.map((value) => <li key={value}><Link className={link} href={`/learn/${value}`}>{domainName(value)}</Link></li>)}</ul>
        </section>
      )}
      {path === "/build/project/versions" && <Versions />}
      {path === "/build/project/datasets" && <section className={panel}>
        <h2 className={heading}>Transaction fixture and account references</h2>
        <p>Each CSV row represents one transaction event identified by transaction_id. The account_id references one of A001–A020. occurred_at contains an offset, and validation converts its value to UTC. Amounts are signed integer minor units for GBP or USD.</p>
        <p>Use --rows, --seed and --skew to control scale and concentration. Use --defects to append one duplicate event, an invalid amount and a timestamp without an offset.</p>
        <Link className={link} href="/build/project/versions/v00">Generate a fixture</Link>
      </section>}
      {path === "/build/project/testing" && <section className={panel}>
        <h2 className={heading}>Run the acceptance tests</h2>
        <p>In the repository, run <code>python3 -m unittest discover -s projects/banking -v</code>. The suite covers repeatable generation, transaction identity, quarantine counts, SQL reconciliation and rollback of a failing snapshot.</p>
        <Link className={link} href="/build/project/versions/v02">Review the database acceptance criteria</Link>
      </section>}
      {overview && <Link className={link} href="/build/project/versions/v00">Start with V00</Link>}
      {href && <section className={panel}>
        <h2 className={heading}>Study resource</h2>
        {area.slug === "explore" && path.startsWith("/explore/spark") && <p>Use these visual explanations to build a mental model. Verify real workload behavior against your own Spark runtime and event metrics.</p>}
        <Link className={link} href={href}>Open {title}</Link>
      </section>}
      {children.length > 0 && <section className="space-y-3">
        <h2 className={heading}>{root ? `Explore ${area.title.toLowerCase()}` : "Related sections"}</h2>
        <ul className="space-y-3">{children.map((section) => <li key={section.path}><Link className={link} href={section.path}>{section.title}</Link></li>)}</ul>
      </section>}
    </div>
  );
}
