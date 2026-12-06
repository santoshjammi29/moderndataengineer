import mechanisms from "@/data/atlas-mechanisms.json";
import Link from "next/link";
import { notFound } from "next/navigation";
import topics from "@/data/atlas-topics.json";
import versions from "@/data/atlas-versions.json";
import { architectureDiagrams } from "@/data/diagrams";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";

const root = "/explore/visual-atlas";
export const dynamicParams = false;
export function generateStaticParams() {
  return [...topics.map(t=>t.slug), ...versions.map(v=>v.id.toLowerCase())].map(slug=>({slug}));
}
type Props = { params: Promise<{slug: string}> };
export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const item = topics.find(t=>t.slug===slug) ?? versions.find(v=>v.id.toLowerCase()===slug);
  return {title: item ? item.title+" | Visual atlas" : "Visual atlas"};
}

export default async function AtlasDetail({params}: Props) {
  const {slug} = await params;
  const versionIndex = versions.findIndex(v=>v.id.toLowerCase()===slug);
  const version = versions[versionIndex];
  const topic = topics.find(t=>t.slug===(version?.slug ?? slug));
  if (!topic) notFound();
  const board=architectureDiagrams.find(d=>d.id===topic.board);
  const boardGitHub = board ? resolveGitHubVisualAsset(board.image) : null;
  const title=version?.title ?? topic.title;
  const previous=versions[versionIndex-1];
  const next=versions[versionIndex+1];
  const steps = version ? [previous?.output ?? "Synthetic input",version.component,version.output,"Acceptance check"] : topic.flow;
  const related=versions.filter(v=>v.slug===topic.slug);
  return <main className="mx-auto max-w-5xl space-y-6 px-5 py-12">
    <Link className="underline" href={root}>All visual atlases</Link>
    <header><p>{version ? version.id+" · Proposed banking platform" : topic.group}</p>
      <h1 className="mt-2 text-4xl font-bold">{title}</h1></header>
    <p>{version ? version.verify : topic.goal}</p>
    {board && boardGitHub && (
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-1)] p-5 space-y-3">
        <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted-foreground)]">
          Canonical Architecture Whiteboard on GitHub
        </p>
        <p className="font-semibold text-[var(--foreground)]">{board.title}</p>
        <p className="text-sm text-[var(--muted-foreground)]">{board.subtitle}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href={boardGitHub.blobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            View Whiteboard .webp on GitHub ↗
          </a>
          <a
            href={boardGitHub.directoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] text-xs sm:text-sm font-semibold transition-colors"
          >
            Browse All 52 Whiteboards ↗
          </a>
        </div>
      </section>
    )}
    {!version && <section><h2 className="text-2xl font-semibold">Learning sequence</h2>
      <ol className="mt-3 list-inside list-decimal space-y-1">{topic.curriculum.map(s=><li key={s}>{s}</li>)}</ol></section>}
    <section><h2 className="text-2xl font-semibold">{version ? "Work through the stage" : "Trace the flow"}</h2>
      <ol className="mt-3 list-inside list-decimal space-y-1">{steps.map((s,i)=><li key={i}>{s}</li>)}</ol></section>
    {version && <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Architecture at {version.id}</h2>
      <p>{version.source} → {version.target}. {version.edge}. {version.risk}</p>
      <details><summary className="cursor-pointer">Read the component relationships through {version.id}</summary>
        <ol className="mt-3 space-y-2">{versions.slice(0,versionIndex+1).map(v=><li key={v.id}>
          <strong>{v.id} · {v.source} → {v.target}.</strong> {v.edge}.
        </li>)}</ol></details>
    </section>}
    {version ? <section><h2 className="text-2xl font-semibold">Practice this stage</h2>
      <p className="mt-2">Add {version.component.toLowerCase()} to produce {version.output.toLowerCase()}. {version.verify}</p>
      <Link className="underline" href={root+"/"+topic.slug}>{topic.title} technology atlas</Link>
    </section> : <section className="grid gap-4 sm:grid-cols-3">
      {Object.entries({Implement:topic.build,Investigate:topic.decide,Verify:topic.verify}).map(([heading,body])=><div className="rounded-xl border p-4" key={heading}><h2 className="font-semibold">{heading}</h2><p className="mt-2">{body}</p></div>)}
    </section>}
    {!version && mechanisms.filter(m=>m.topic===slug).map(m=><section key={m.file} className="space-y-3">
      <h2 className="text-2xl font-semibold">{m.title}</h2>
      <p>{m.subtitle}</p>
      <ol className="list-inside list-decimal">{m.flow.map(s=><li key={s}>{s}</li>)}</ol>
      {m.panels.map(([heading,body])=><p key={heading}><strong>{heading}.</strong> {body}</p>)}
      <p className="flex flex-wrap gap-4 underline"><a href={m.reference} target="_blank" rel="noopener noreferrer">Official documentation ↗</a></p>
    </section>)}
    <nav className="flex flex-wrap gap-5 underline" aria-label="Related learning">
      {board && <Link href={"/whiteboards?diagram="+board.id}>{board.title} whiteboard</Link>}
      {board?.docLink && <a href={board.docLink}>Whiteboard documentation reference</a>}
      <Link href="/code-practice">Coding practice</Link>
      {!version && related.map(v=><Link key={v.id} href={root+"/"+v.id.toLowerCase()}>{v.id} · {v.title}</Link>)}
      {version && previous && <Link href={root+"/"+previous.id.toLowerCase()}>Previous · {previous.title}</Link>}
      {version && next && <Link href={root+"/"+next.id.toLowerCase()}>Next · {next.title}</Link>}
    </nav>
  </main>;
}
