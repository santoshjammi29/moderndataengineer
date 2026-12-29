import { NextResponse } from "next/server";
import { serverlessDb } from "@/lib/db";
import { architectureDiagrams } from "@/data/diagrams";
import { readBoundedJson } from "@/lib/request-body";
import {
  getAllQuestions,
  getAllArchitectureScenarios,
  resolveCanonicalQaId,
  resolveKnowledgeItem,
} from "@/lib/content-resolver";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16_384;
const MAX_IDS = 50;
const MAX_ID_LENGTH = 120;

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJson<{ ids?: unknown }>(
      request,
      MAX_BODY_BYTES,
      "Request body"
    );
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, error: bodyResult.error },
        { status: bodyResult.status, headers: PRIVATE_HEADERS }
      );
    }

    const { ids } = bodyResult.data ?? {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: true, items: [] },
        { headers: PRIVATE_HEADERS }
      );
    }

    if (ids.length > MAX_IDS) {
      return NextResponse.json(
        { success: false, error: `Maximum ${MAX_IDS} IDs per request` },
        { status: 400, headers: PRIVATE_HEADERS }
      );
    }
    if (ids.some((id) => typeof id !== "string" || id.trim().length === 0 || id.length > MAX_ID_LENGTH)) {
      return NextResponse.json(
        { success: false, error: `All IDs must be non-empty strings <= ${MAX_ID_LENGTH} characters` },
        { status: 400, headers: PRIVATE_HEADERS }
      );
    }

    const idSet = new Set(ids.map((x: string) => x.trim()));
    const resolved: Array<{ id: string; title: string; type: string; href: string }> = [];

    const idList = Array.from(idSet);
    const hasAmbiguousId = idList.some(
      (id) => !/^(qa-|arch-|concept-|diagram-|code-)/.test(id)
    );
    const needsConcepts = hasAmbiguousId || idList.some((id) => id.startsWith("concept-"));
    const needsQuestions = hasAmbiguousId || idList.some((id) => id.startsWith("qa-"));
    const needsArch = hasAmbiguousId || idList.some((id) => id.startsWith("arch-"));
    const needsCode = hasAmbiguousId || idList.some((id) => id.startsWith("code-"));

    const [concepts, questions, arch, code] = await Promise.all([
      needsConcepts ? serverlessDb.getConcepts() : Promise.resolve([]),
      needsQuestions ? getAllQuestions() : Promise.resolve([]),
      needsArch ? getAllArchitectureScenarios() : Promise.resolve([]),
      needsCode ? serverlessDb.getCodePractice() : Promise.resolve(null),
    ]);

    const conceptById = new Map(concepts.map((c) => [c.id, c]));
    const questionById = new Map(questions.map((q) => [q.id, q]));
    const archById = new Map(arch.map((a) => [a.id, a]));
    const diagramById = new Map(architectureDiagrams.map((d) => [d.id, d]));

    for (const id of idSet) {
      const bareId = id.replace(/^(qa-|arch-|concept-|diagram-)/, "");
      const canonicalQaId = resolveCanonicalQaId(bareId);

      const c = conceptById.get(id) || conceptById.get(bareId);
      if (c) {
        resolved.push({
          id,
          title: c.term,
          type: "concept",
          href: `/concepts?tab=concepts&category=${encodeURIComponent(c.category || "ALL")}&term=${encodeURIComponent(c.term)}`,
        });
        continue;
      }

      const q = questionById.get(id) || questionById.get(canonicalQaId) || questionById.get(bareId);
      if (q) {
        resolved.push({
          id,
          title: q.question,
          type: "q&a",
          href: `/qa-prep?category=${encodeURIComponent(q.category || "ALL")}&card=${encodeURIComponent(q.id)}`,
        });
        continue;
      }

      const a = archById.get(id) || archById.get(bareId);
      if (a) {
        resolved.push({
          id,
          title: a.question,
          type: "scenario",
          href: `/architecture?category=${encodeURIComponent(a.category || "ALL")}&card=${encodeURIComponent(a.id)}`,
        });
        continue;
      }

      const wb = diagramById.get(id) || diagramById.get(bareId);
      if (wb) {
        resolved.push({
          id,
          title: wb.title,
          type: "whiteboard",
          href: `/whiteboards?diagram=${encodeURIComponent(wb.id)}`,
        });
        continue;
      }

      if (code) {
        const py = (code.python || []).find((item) => item.id === id || `code-python-${item.id}` === id);
        if (py) {
          resolved.push({ id, title: py.title, type: "python", href: `/code-practice?db=python&id=${encodeURIComponent(py.id)}&mode=practice` });
          continue;
        }
        const psp = (code.pyspark || []).find((item) => item.id === id || `code-pyspark-${item.id}` === id);
        if (psp) {
          resolved.push({ id, title: psp.title, type: "pyspark", href: `/code-practice?db=pyspark&id=${encodeURIComponent(psp.id)}&mode=practice` });
          continue;
        }
        const ssql = (code.sparksql || []).find((item) => item.id === id || `code-sparksql-${item.id}` === id);
        if (ssql) {
          resolved.push({ id, title: ssql.title, type: "spark sql", href: `/code-practice?db=sparksql&id=${encodeURIComponent(ssql.id)}&mode=practice` });
          continue;
        }
        const msql = (code.mssql || []).find((item) => item.id === id || `code-mssql-${item.id}` === id);
        if (msql) {
          resolved.push({ id, title: msql.title, type: "t-sql", href: `/code-practice?db=mssql&id=${encodeURIComponent(msql.id)}&mode=practice` });
          continue;
        }
      }

      // Fallback to universal content resolver for cheat sheets, companies, tracks, simulators, etc.
      const resolvedItem = await resolveKnowledgeItem(id);
      if (resolvedItem) {
        resolved.push({
          id,
          title: resolvedItem.title,
          type: resolvedItem.category.toLowerCase(),
          href: resolvedItem.href,
        });
        continue;
      }

      resolved.push({
        id,
        title: `Saved Item (${id})`,
        type: "saved",
        href: `/search-topics?q=${encodeURIComponent(id)}`,
      });
    }

    return NextResponse.json(
      { success: true, items: resolved },
      { headers: PRIVATE_HEADERS }
    );
  } catch (error: any) {
    console.error("[bookmarks/resolve] Internal error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500, headers: PRIVATE_HEADERS }
    );
  }
}
