import Link from "next/link";
import { notFound } from "next/navigation";
import topics from "@/data/atlas-topics.json";
import versions from "@/data/atlas-versions.json";
import { architectureDiagrams } from "@/data/diagrams";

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
  const file="/visual-atlas/"+(version?.id ?? topic.file);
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
    <a href={file+".svg"} aria-label={"Open scalable diagram for "+title}>
      <picture><source media="(prefers-color-scheme: light)" srcSet={file+"-light.webp"}/>
        <img className="w-full rounded-xl" src={file+"-dark.webp"} alt={title+" diagram. The flow and exercises follow below."} width="1440" height="810"/>
      </picture>
    </a>
    <nav aria-label="Diagram downloads" className="flex flex-wrap gap-5 underline">
      <a download href={file+".png"}>8K PNG</a><a download href={file+"-4k.png"}>4K PNG</a><a download href={file+".svg"}>Editable SVG</a>
    </nav>
    {!version && <section><h2 className="text-2xl font-semibold">Learning sequence</h2>
      <ol className="mt-3 list-inside list-decimal space-y-1">{topic.curriculum.map(s=><li key={s}>{s}</li>)}</ol></section>}
    <section><h2 className="text-2xl font-semibold">{version ? "Work through the stage" : "Trace the flow"}</h2>
      <ol className="mt-3 list-inside list-decimal space-y-1">{steps.map((s,i)=><li key={i}>{s}</li>)}</ol></section>
    {version ? <section><h2 className="text-2xl font-semibold">Practice this stage</h2>
      <p className="mt-2">Add {version.component.toLowerCase()} to produce {version.output.toLowerCase()}. {version.verify}</p>
      <Link className="underline" href={root+"/"+topic.slug}>{topic.title} technology atlas</Link>
    </section> : <section className="grid gap-4 sm:grid-cols-3">
      {Object.entries({Implement:topic.build,Investigate:topic.decide,Verify:topic.verify}).map(([heading,body])=><div className="rounded-xl border p-4" key={heading}><h2 className="font-semibold">{heading}</h2><p className="mt-2">{body}</p></div>)}
    </section>}
    <nav className="flex flex-wrap gap-5 underline" aria-label="Related learning">
      {board && <Link href={"/whiteboards?diagram="+board.id}>{board.title} whiteboard</Link>}
      <Link href="/code-practice">Coding practice</Link>
      {!version && related.map(v=><Link key={v.id} href={root+"/"+v.id.toLowerCase()}>{v.id} · {v.title}</Link>)}
      {version && previous && <Link href={root+"/"+previous.id.toLowerCase()}>Previous · {previous.title}</Link>}
      {version && next && <Link href={root+"/"+next.id.toLowerCase()}>Next · {next.title}</Link>}
    </nav>
  </main>;
}
