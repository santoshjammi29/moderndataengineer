import { AcademyHome } from "@/components/academy/academy-page";
import { generatePageMetadata } from "@/lib/seo";

export const metadata = generatePageMetadata({
  title: "Modern Data Engineer Academy",
  description: "Learn data engineering from local Python and SQL to Spark, lakehouse operations and architecture through a prerequisite-driven curriculum and a synthetic banking project.",
  path: "/",
});

export default function Home() {
  return <AcademyHome />;
}
