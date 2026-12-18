import { permanentRedirect } from "next/navigation";

interface MindmapPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function MindmapRedirectPage({ searchParams }: MindmapPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const params = new URLSearchParams();
  params.set("view", "mindmap");

  for (const [key, value] of Object.entries(resolved)) {
    if (key === "view" || key === "tab") continue;
    if (typeof value === "string" && value.trim()) {
      params.set(key, value);
    } else if (Array.isArray(value) && value[0]) {
      params.set(key, value[0]);
    }
  }

  permanentRedirect(`/concepts?${params.toString()}`);
}
