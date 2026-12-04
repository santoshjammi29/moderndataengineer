import Link from "next/link";
import { notFound } from "next/navigation";
import { academyPages } from "@/academy/graph";
import { AcademyPage } from "@/components/academy/academy-page";
import { generatePageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ academy: string; section?: string[] }> };

const pages = academyPages();
const byPath = new Map(pages.map((page) => [page.path, page]));

export function generateStaticParams() {
  return pages.map(({ path }) => {
    const [academy, ...section] = path.slice(1).split("/");
    return { academy, section };
  });
}

async function resolvePage({ params }: Props) {
  const { academy, section = [] } = await params;
  const path = "/" + [academy, ...section].join("/");
  const page = byPath.get(path);
  if (!page) notFound();
  return page;
}

export async function generateMetadata(props: Props) {
  const page = await resolvePage(props);
  return generatePageMetadata({ title: page.title, description: `${page.title} in the Modern Data Engineer academy.`, path: page.path });
}

export default async function Page(props: Props) {
  const page = await resolvePage(props);
  const parts = page.path.slice(1).split("/");
  const parents = parts.slice(0, -1).flatMap((_, index) => {
    const parent = byPath.get("/" + parts.slice(0, index + 1).join("/"));
    return parent ? [parent] : [];
  });
  return (
    <div className="space-y-5">
      <nav aria-label="Academy breadcrumbs"><ol className="flex flex-wrap gap-2 text-sm">
        <li><Link className="text-primary underline underline-offset-4" href="/">Home</Link><span className="ml-2" aria-hidden="true">/</span></li>
        {parents.map((parent) => <li key={parent.path}><Link className="text-primary underline underline-offset-4" href={parent.path}>{parent.title}</Link><span className="ml-2" aria-hidden="true">/</span></li>)}
        <li aria-current="page">{page.title}</li>
      </ol></nav>
      <AcademyPage {...page} />
    </div>
  );
}
