import sitemap from "@/lib/site-sitemap";

// The XML sitemap must escape query separators independently of URL encoding.
const xmlCharacters: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
};

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => xmlCharacters[character]);
}

export const dynamic = "force-static";

export async function GET() {
  const entries = await sitemap();
  const urls = entries.map(({ url, lastModified, changeFrequency, priority }) => {
    const modified = lastModified instanceof Date ? lastModified.toISOString() : lastModified;
    return [
      "<url>",
      `<loc>${escapeXml(url)}</loc>`,
      modified ? `<lastmod>${escapeXml(modified)}</lastmod>` : "",
      changeFrequency ? `<changefreq>${changeFrequency}</changefreq>` : "",
      priority !== undefined ? `<priority>${priority}</priority>` : "",
      "</url>",
    ].join("");
  });
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n"), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
