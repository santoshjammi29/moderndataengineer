import { AtlasSearch } from "./atlas-search";
import Link from "next/link";
import topics from "@/data/atlas-topics.json";
import versions from "@/data/atlas-versions.json";
import { VisualAtlasGitHubBanner } from "@/components/ui/visual-atlas-github-banner";

export const metadata = { title: "Visual atlas | Modern Data Engineer" };
const groups = [...new Set(topics.map(topic => topic.group))];

export default function VisualAtlas() {
  return <main className="mx-auto max-w-6xl space-y-10 px-5 py-12">
    <header className="space-y-3">
      <Link className="underline" href="/whiteboards">Architecture whiteboards</Link>
      <h1 className="mt-2 text-4xl font-bold">Data engineering visual atlas</h1>
      <p>Start with a technology you use. Trace one mechanism, inspect its whiteboard on GitHub, then test it on a synthetic banking ledger.</p>
      <a className="underline" href="#banking">Follow the proposed banking project from V00 to V18</a>
    </header>
    <VisualAtlasGitHubBanner
      title="Architecture Whiteboards & Cheatsheet Visuals on GitHub"
      description="All 52 hand-drawn architecture whiteboards and 37 high-density cheatsheet posters are hosted directly in our GitHub repositories rather than published as static website images."
    />
    <AtlasSearch entries={[
      ...topics.map(t=>({slug:t.slug,title:t.title,keywords:[t.group,t.goal,...t.curriculum,...t.flow].join(" ")})),
      ...versions.map(v=>({slug:v.id.toLowerCase(),title:v.id+" · "+v.title,keywords:v.component+" "+v.output}))
    ]}/>
    {groups.map(group => <section key={group}>
      <h2 className="mb-4 text-2xl font-semibold">{group}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{topics.filter(t=>t.group===group).map(t=><li key={t.slug} className="min-w-0 rounded-xl border p-4">
        <Link className="font-semibold underline underline-offset-4" href={'/explore/visual-atlas/'+t.slug}>{t.title}</Link>
        <p className="mt-2 text-sm">{t.goal}</p>
      </li>)}</ul>
    </section>)}
    <section id="banking" className="space-y-4">
      <h2 className="text-3xl font-bold">Enterprise banking project</h2>
      <p>Each proposed exercise extends the preceding version. Open a stage to see the component it introduces and the check that demonstrates it works.</p>
      <ol className="grid gap-3 sm:grid-cols-2">{versions.map(v=><li key={v.id} className="rounded-xl border p-4">
        <Link className="underline" href={'/explore/visual-atlas/'+v.id.toLowerCase()}>{v.id} · {v.title}</Link>
      </li>)}</ol>
    </section>
  </main>;
}
