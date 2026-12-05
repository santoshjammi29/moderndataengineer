"use client";

import Link from "next/link";
import { useState } from "react";

type Entry = { slug: string; title: string; keywords: string };

export function AtlasSearch({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = words.length ? entries.filter(entry => words.every(word =>
    (entry.title+" "+entry.keywords).toLowerCase().includes(word))) : [];
  return <section aria-label="Search the visual atlas" className="space-y-3">
    <label htmlFor="atlas-query" className="block font-semibold">Find a topic or project stage</label>
    <input type="search" id="atlas-query" value={query} onChange={event=>setQuery(event.target.value)}
      placeholder="Try joins, governance, or V08" className="w-full rounded-lg border bg-transparent px-4 py-3 sm:max-w-xl"/>
    <p aria-live="polite" className="text-sm">{words.length ? matches.length+" results" : ""}</p>
    {matches.length>0 && <ul className="grid gap-2 sm:grid-cols-2">{matches.map(entry=>
      <li key={entry.slug}><Link className="underline" href={"/explore/visual-atlas/"+entry.slug}>{entry.title}</Link></li>)}</ul>}
  </section>;
}
