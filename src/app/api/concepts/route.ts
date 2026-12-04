import { NextResponse } from "next/server";
import { getConceptsDAL } from "@/lib/dal";

const MAX_QUERY_LENGTH = 160;
const MAX_FIELD_LENGTH = 64;
const MAX_LIMIT = 2000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().slice(0, MAX_QUERY_LENGTH).toLowerCase();
  const category = (searchParams.get("category") || "ALL").trim().slice(0, MAX_FIELD_LENGTH);
  const id = searchParams.get("id")?.trim().slice(0, MAX_FIELD_LENGTH) || null;
  const rawLimit = Number.parseInt(searchParams.get("limit") || "", 10);
  // Optional cap; when omitted the full (static, cacheable) list is returned for backwards compatibility.
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, MAX_LIMIT) : Infinity;

  const allConcepts = await getConceptsDAL();

  if (id) {
    const single = allConcepts.find((c) => c.id === id);
    return NextResponse.json(
      { success: !!single, data: single ? [single] : [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400, max-age=60",
          "CDN-Cache-Control": "public, s-maxage=86400",
          "Cloudflare-CDN-Cache-Control": "public, s-maxage=86400",
        },
      }
    );
  }

  const filtered = allConcepts.filter((item) => {
    if (category !== "ALL" && item.category !== category) {
      return false;
    }
    if (q) {
      return (
        item.id.toLowerCase().includes(q) ||
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return NextResponse.json(
    {
      total: filtered.length,
      data: Number.isFinite(limit) ? filtered.slice(0, limit) : filtered,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400, max-age=60",
        "CDN-Cache-Control": "public, s-maxage=86400",
        "Cloudflare-CDN-Cache-Control": "public, s-maxage=86400",
      },
    }
  );
}
