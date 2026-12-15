import type {
  Concept,
  ArchitectureQuestion,
  UnifiedQuestion,
  CompanyProfile,
  CodeSheetItem,
  CheatCode,
  ModernBlueprint,
  ModernCodeMatrix,
  ModernCostPlaybook,
  LearningPath,
  EvidenceSource,
} from "@/types/data";

export interface ResolvedKnowledgeItem {
  id: string;
  catalogId: string;
  title: string;
  category: string;
  difficulty?: string;
  domain?: string;
  subdomain?: string;
  href: string;
  badge?: string;
  summary?: string;
  details: {
    question?: string;
    answer?: string;
    rubricPoints?: string[];
    companyTargets?: string[];
    tags?: string[];
    problemStatement?: string;
    constraints?: string[];
    architectureSolution?: string;
    tradeoffs?: string[];
    blueprintId?: string;
    definition?: string;
    explanation?: string;
    keyPoints?: string[];
    language?: string;
    code?: string;
    use_case?: string;
    output?: string;
    problem?: string;
    solution?: string;
    whyItMatters?: string;
    impact?: string;
    subtitle?: string;
    description?: string;
    architectNotes?: string;
    technicalMechanisms?: string[];
    personaBreakdown?: Record<string, string>;
    failureModesAndTriage?: string[];
    governanceAndCompliance?: string[];
    image?: string;
    tier?: string;
    location?: string;
    seniorDeSalary?: string;
    architectSalary?: string;
    stack?: string[];
    interviewFocus?: string[];
    keyChallenges?: string;
    sampleQuestions?: string[];
    executiveSummary?: string;
    modules?: any[];
    savings?: string;
    topic?: string;
    python?: string;
    pyspark?: string;
    sparksql?: string;
    duckdb?: string;
    snowflake?: string;
    bigquery?: string;
    trino?: string;
    sources?: EvidenceSource[];
  };
}

// Runtime loader for multi-megabyte QA & Architecture datasets.
// Reads from Cloudflare Static Assets / R2 shards in Workers (keeping handler.mjs lean and
// preventing Cloudflare Workers 128 MB OOM / error code 1102), and falls back to Node fs in local dev/tests.
interface ShardManifestEntry {
  index: number;
  key: string;
  count: number;
  hash: string;
}

interface ShardManifest {
  collections?: {
    qa?: { shards?: ShardManifestEntry[] };
    scenarios?: { shards?: ShardManifestEntry[] };
  };
}

let manifestValue: ShardManifest | null = null;
const shardJsonValueCache = new Map<string, any>();

async function fetchRuntimeArtifactJson<T>(relativeKey: string): Promise<T | null> {
  if (shardJsonValueCache.has(relativeKey)) {
    return shardJsonValueCache.get(relativeKey) as T;
  }

  let resolved: T | null = null;

  // 1. Cloudflare Workers: Static Assets binding (zero-cost) -> R2 bucket fallback
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as
      | {
          ASSETS?: { fetch: (req: Request) => Promise<Response> };
          ARTIFACTS_BUCKET?: { get: (key: string) => Promise<{ json: <R>() => Promise<R> } | null> };
        }
      | undefined;
    if (env?.ASSETS) {
      const res = await env.ASSETS.fetch(
        new Request(`https://moderndataengineer.uk/_artifacts/${relativeKey}`)
      );
      if (res.ok) resolved = (await res.json()) as T;
    }
    if (!resolved && env?.ARTIFACTS_BUCKET) {
      const obj = await env.ARTIFACTS_BUCKET.get(relativeKey);
      if (obj) resolved = await obj.json<T>();
    }
  } catch {
    // Not in Cloudflare runtime; fall through to local filesystem
  }

  // 2. Local Node.js / Vitest filesystem fallback (dynamic path prevents webpack/esbuild inlining)
  if (!resolved) {
    try {
      const fs = await import("fs");
      const path = await import("path");
      const cwd = process.cwd();
      const candidates = [
        path.join(cwd, "public", "_artifacts", relativeKey),
        path.join(cwd, ".build-artifacts", "r2", relativeKey),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          resolved = JSON.parse(fs.readFileSync(candidate, "utf-8")) as T;
          break;
        }
      }
    } catch {
      // Ignore fs errors in edge runtime
    }
  }

  if (resolved !== null) {
    shardJsonValueCache.set(relativeKey, resolved);
  }
  return resolved;
}

async function getArtifactManifest(): Promise<ShardManifest | null> {
  if (!manifestValue) {
    manifestValue = await fetchRuntimeArtifactJson<ShardManifest>("manifest.json");
  }
  return manifestValue;
}

async function readLocalDataJson<T>(filename: string): Promise<T[]> {
  try {
    const fs = await import("fs");
    const path = await import("path");
    const fullPath = path.join(process.cwd(), "src", "data", "json", filename);
    if (fs.existsSync(fullPath)) {
      return JSON.parse(fs.readFileSync(fullPath, "utf-8")) as T[];
    }
  } catch {
    // Ignore in edge runtime
  }
  return [];
}

async function loadShardedCollection<T>(
  collection: "qa" | "scenarios",
  localFallbackFiles: string[]
): Promise<T[]> {
  const manifest = await getArtifactManifest();
  const shardEntries = manifest?.collections?.[collection]?.shards;
  const shardPaths = shardEntries?.map((entry) => entry.key).filter(Boolean);
  if (shardPaths && shardPaths.length > 0) {
    const results: T[] = [];
    // Load in bounded batches of 6 to avoid Worker memory spikes
    for (let i = 0; i < shardPaths.length; i += 6) {
      const batch = await Promise.all(
        shardPaths.slice(i, i + 6).map((p) => fetchRuntimeArtifactJson<T[]>(p))
      );
      for (const chunk of batch) {
        if (Array.isArray(chunk)) results.push(...chunk);
      }
    }
    if (results.length > 0) return results;
  }

  const localChunks = await Promise.all(localFallbackFiles.map((f) => readLocalDataJson<T>(f)));
  return localChunks.flat();
}

// Memory caches for resolved datasets (never cache unsettled cross-request Promises in Workers)
let questionsValue: UnifiedQuestion[] | null = null;
let archValue: ArchitectureQuestion[] | null = null;
let conceptsCache: Promise<Concept[]> | null = null;
let codePracticeCache: Promise<Record<string, CodeSheetItem[]>> | null = null;
let cheatsheetsCache: Promise<{ core: CheatCode[]; dbx: any }> | null = null;
let companiesCache: Promise<CompanyProfile[]> | null = null;
let blueprintsCache: Promise<ModernBlueprint[]> | null = null;
let costPlaybooksCache: Promise<ModernCostPlaybook[]> | null = null;
let codeMatrixCache: Promise<ModernCodeMatrix[]> | null = null;
let pathsCache: Promise<LearningPath[]> | null = null;

async function getQuestions(): Promise<UnifiedQuestion[]> {
  if (!questionsValue) {
    questionsValue = await loadShardedCollection<UnifiedQuestion>("qa", [
      "questions.json",
      "data_de.json",
    ]);
  }
  return questionsValue;
}

async function getArchitecture(): Promise<ArchitectureQuestion[]> {
  if (!archValue) {
    archValue = await loadShardedCollection<ArchitectureQuestion>("scenarios", [
      "data_architecture.json",
    ]);
  }
  return archValue;
}

async function getConcepts(): Promise<Concept[]> {
  if (!conceptsCache) {
    conceptsCache = import("@/data/json/data_concepts.json").then(
      (m) => m.default as unknown as Concept[]
    );
  }
  return conceptsCache;
}

async function getCodePractice(): Promise<Record<string, CodeSheetItem[]>> {
  if (!codePracticeCache) {
    codePracticeCache = Promise.all([
      import("@/data/json/data_pyspark.json").then((m) => m.default as unknown as CodeSheetItem[]),
      import("@/data/json/data_sparksql.json").then((m) => m.default as unknown as CodeSheetItem[]),
      import("@/data/json/data_python.json").then((m) => m.default as unknown as CodeSheetItem[]),
      import("@/data/json/data_mssql.json").then((m) => m.default as unknown as CodeSheetItem[]),
      import("@/data/json/databricks_100.json").then((m) => m.default as any[]),
    ]).then(([pyspark, sparksql, python, mssql, dbx100]) => ({
      pyspark,
      sparksql,
      python,
      mssql,
      dbx100: dbx100.map((item: any) => ({
        id: `dbx100-${item.day}`,
        title: item.title,
        level: item.level || "ADVANCED",
        category: "Databricks 100",
        description: item.summary || item.description || "",
        code: item.code || item.implementation || "",
        use_case: item.realWorldContext || (item.keyPoints ? item.keyPoints.join("; ") : ""),
        notes: item.keyPoints || [],
      })),
    }));
  }
  return codePracticeCache;
}

async function getCheatsheets() {
  if (!cheatsheetsCache) {
    cheatsheetsCache = Promise.all([
      import("@/data/json/data_cheatsheet.json").then((m) => m.default as unknown as CheatCode[]),
      import("@/data/json/databricks_cheatsheets.json").then((m) => m.default),
    ]).then(([core, dbx]) => ({ core, dbx }));
  }
  return cheatsheetsCache;
}

async function getCompanies(): Promise<CompanyProfile[]> {
  if (!companiesCache) {
    companiesCache = import("@/data/json/company_profiles.json").then(
      (m) => m.default as unknown as CompanyProfile[]
    );
  }
  return companiesCache;
}

async function getModernBlueprints(): Promise<ModernBlueprint[]> {
  if (!blueprintsCache) {
    blueprintsCache = import("@/data/json/modern_blueprints.json").then(
      (m) => m.default as unknown as ModernBlueprint[]
    );
  }
  return blueprintsCache;
}

async function getCostPlaybooks(): Promise<ModernCostPlaybook[]> {
  if (!costPlaybooksCache) {
    costPlaybooksCache = import("@/data/json/modern_cost_playbooks.json").then(
      (m) => m.default as unknown as ModernCostPlaybook[]
    );
  }
  return costPlaybooksCache;
}

async function getCodeMatrix(): Promise<ModernCodeMatrix[]> {
  if (!codeMatrixCache) {
    codeMatrixCache = import("@/data/json/modern_code_matrix.json").then(
      (m) => m.default as unknown as ModernCodeMatrix[]
    );
  }
  return codeMatrixCache;
}

async function getLearningPaths(): Promise<LearningPath[]> {
  if (!pathsCache) {
    pathsCache = import("@/data/json/data_paths.json").then(
      (m) => m.default as unknown as LearningPath[]
    );
  }
  return pathsCache;
}

/**
 * Resolves a knowledge base item by its search catalog ID or direct ID.
 */
export async function resolveKnowledgeItem(
  catalogId: string,
  categoryHint?: string
): Promise<ResolvedKnowledgeItem | null> {
  const trimmedId = catalogId.trim();
  if (!trimmedId) return null;

  // 1. GUIDED TRACK (topic-*)
  if (trimmedId.startsWith("topic-")) {
    const key = trimmedId.replace(/^topic-/, "");
    const { GUIDED_TOPICS } = await import("@/data/guided-learning-topics");
    const found = GUIDED_TOPICS.find((t) => t.key.toLowerCase() === key.toLowerCase());
    if (found) {
      return {
        id: found.key,
        catalogId: trimmedId,
        title: found.label,
        category: "Guided Track",
        domain: found.domain,
        href: `/guided-learning?topic=${found.key}`,
        badge: `Track · ${found.domain}`,
        summary: found.description,
        details: {
          description: found.description,
          executiveSummary: found.executiveSummary,
          modules: found.description ? [found.description] : [],
          sources: found.sources || [],
        },
      };
    }
  }

  // 2. WHITEBOARD ARCHITECTURE BLUEPRINT (diagram-* or bp-*)
  if (trimmedId.startsWith("diagram-")) {
    const dId = trimmedId.replace(/^diagram-/, "");
    const { architectureDiagrams } = await import("@/data/diagrams");
    const found = architectureDiagrams.find((d) => d.id === dId);
    if (found) {
      return {
        id: found.id,
        catalogId: trimmedId,
        title: found.title,
        category: "Blueprints",
        domain: found.category,
        href: `/architecture#${found.id}`,
        badge: "Whiteboard Blueprint",
        summary: found.description,
        details: {
          subtitle: found.subtitle,
          description: found.description,
          keyPoints: found.keyPoints || [],
          architectNotes: found.architectNotes,
          technicalMechanisms: (found.technicalMechanisms as any[]) || [],
          personaBreakdown: (found.personaBreakdown as unknown as Record<string, string>) || {},
          failureModesAndTriage: (found.failureModesAndTriage as any[]) || [],
          governanceAndCompliance: (found.governanceAndCompliance as any[]) || [],
          image: found.image,
        },
      };
    }
  }

  if (trimmedId.startsWith("bp-")) {
    const bId = trimmedId.replace(/^bp-/, "");
    const blueprints = await getModernBlueprints();
    const found = blueprints.find((b) => b.id === bId);
    if (found) {
      return {
        id: found.id,
        catalogId: trimmedId,
        title: found.title,
        category: "Blueprints",
        domain: found.category,
        href: "/modern-stack#blueprints",
        badge: found.category,
        summary: found.costEstimate,
        details: {
          description: `${found.category} blueprint architecture.`,
          keyPoints: found.tags || [],
          savings: found.costEstimate,
        },
      };
    }
  }

  // 3. CONCEPTS (concept-*)
  if (trimmedId.startsWith("concept-") || categoryHint === "Concepts") {
    const cId = trimmedId.replace(/^concept-/, "");
    const concepts = await getConcepts();
    const found = concepts.find((c) => c.id === cId || c.term.toLowerCase() === cId.toLowerCase());
    if (found) {
      return {
        id: found.id,
        catalogId: trimmedId,
        title: found.term,
        category: "Concepts",
        difficulty: found.difficulty,
        domain: found.category,
        href: `/concepts?tab=concepts&category=${encodeURIComponent(found.category)}&term=${encodeURIComponent(found.term)}`,
        badge: found.difficulty || "Foundations",
        summary: found.definition,
        details: {
          definition: found.definition,
          explanation: found.explanation,
          keyPoints: found.keyPoints || [],
          sources: (found as any).sources || [],
        },
      };
    }
  }

  // 4. ARCHITECTURE SCENARIO (arch-*)
  if (trimmedId.startsWith("arch-") || categoryHint === "Architecture") {
    const aId = trimmedId.replace(/^arch-/, "");
    const arch = await getArchitecture();
    const found = arch.find((a) => a.id === aId || `arch-${a.id}` === trimmedId);
    if (found) {
      const anyFound = found as any;
      return {
        id: found.id,
        catalogId: trimmedId,
        title: anyFound.title || found.question || `Scenario ${found.id}`,
        category: "Architecture",
        difficulty: found.difficulty || "ARCHITECT",
        domain: found.category,
        subdomain: found.niche,
        href: `/architecture?category=${encodeURIComponent(found.category || "ALL")}&card=${encodeURIComponent(found.id)}`,
        badge: found.difficulty || "System Design",
        summary: found.question || anyFound.problemStatement,
        details: {
          question: found.question,
          problemStatement: anyFound.problemStatement || found.question,
          constraints: anyFound.constraints || [],
          architectureSolution: anyFound.architectureSolution || found.answer,
          tradeoffs: anyFound.tradeoffs || [],
          blueprintId: anyFound.blueprintId,
          sources: (anyFound.sources || (found as any).sources) || [],
        },
      };
    }
  }

  // 5. Q&A PREP (qa-*)
  if (trimmedId.startsWith("qa-") || categoryHint === "Q&A Prep") {
    const qId = trimmedId.replace(/^qa-/, "");
    const questions = await getQuestions();
    const found = questions.find((q) => q.id === qId || `qa-${q.id}` === trimmedId);
    if (found) {
      return {
        id: found.id,
        catalogId: trimmedId,
        title: found.question,
        category: "Q&A Prep",
        difficulty: found.difficulty || "HARD",
        domain: found.domain || found.category,
        subdomain: found.niche,
        href: `/qa-prep?category=${encodeURIComponent(found.category || "ALL")}&card=${encodeURIComponent(found.id)}`,
        badge: found.difficulty || "Interview Drill",
        summary: found.question,
        details: {
          question: found.question,
          answer: found.answer,
          rubricPoints: found.rubricPoints || [],
          companyTargets: found.companyTargets || [],
          tags: Array.isArray(found.tags) ? found.tags : found.niche ? [found.niche] : [],
          code: found.code,
          sources: (found as any).sources || [],
        },
      };
    }
  }

  // 6. CODE PRACTICE (code-*, matrix-pattern-*)
  if (trimmedId.startsWith("code-") || categoryHint === "Code Practice") {
    const code = await getCodePractice();
    let foundItem: CodeSheetItem | undefined;
    let language = "Code Practice";

    for (const [lang, items] of Object.entries(code)) {
      foundItem = items.find(
        (it) =>
          it.id === trimmedId ||
          `code-${lang}-${it.id}` === trimmedId ||
          trimmedId.endsWith(`-${it.id}`)
      );
      if (foundItem) {
        language = lang.toUpperCase();
        break;
      }
    }

    if (foundItem) {
      return {
        id: foundItem.id,
        catalogId: trimmedId,
        title: foundItem.title,
        category: "Code Practice",
        difficulty: String(foundItem.level),
        domain: foundItem.category || language,
        href: "/code-practice",
        badge: String(foundItem.level || language),
        summary: foundItem.description,
        details: {
          language,
          description: foundItem.description,
          code: foundItem.code,
          use_case: foundItem.use_case,
        },
      };
    }
  }

  if (trimmedId.startsWith("matrix-pattern-")) {
    const matrix = await getCodeMatrix();
    const idx = parseInt(trimmedId.replace(/^matrix-pattern-/, ""), 10) - 1;
    const found = matrix[idx];
    if (found) {
      return {
        id: `matrix-${idx + 1}`,
        catalogId: trimmedId,
        title: `${found.topic} (Polyglot Code Matrix)`,
        category: "Code Practice",
        domain: "Polyglot Matrix",
        href: "/modern-stack?tab=matrix",
        badge: "Comparative Matrix",
        summary: `Comparative code pattern for ${found.topic} across PySpark, Python, DuckDB, Snowflake, and BigQuery.`,
        details: {
          topic: found.topic,
          python: found.python,
          pyspark: found.pyspark,
          sparksql: found.sparksql,
          duckdb: found.duckdb,
          snowflake: found.snowflake,
          bigquery: found.bigquery,
          trino: found.trino,
        },
      };
    }
  }

  // 7. CHEAT SHEETS (cheat-*, dbx-cheat-*)
  if (trimmedId.startsWith("cheat-") || trimmedId.startsWith("dbx-cheat-") || categoryHint === "Cheat Sheets") {
    const { core, dbx } = await getCheatsheets();
    const cId = trimmedId.replace(/^cheat-/, "");
    const coreFound = core.find((c) => c.id === cId);
    if (coreFound) {
      return {
        id: coreFound.id,
        catalogId: trimmedId,
        title: coreFound.title,
        category: "Cheat Sheets",
        domain: coreFound.category,
        href: `/cheat-sheet?id=${coreFound.id}`,
        badge: coreFound.impact || "PROD",
        summary: coreFound.problem,
        details: {
          problem: coreFound.problem,
          solution: coreFound.solution,
          whyItMatters: coreFound.whyItMatters,
          impact: coreFound.impact,
          tags: coreFound.tags,
        },
      };
    }

    const dbxId = trimmedId.replace(/^dbx-cheat-/, "");
    const dbxCards = (dbx as any)?.cards || [];
    const dbxFound = dbxCards.find((c: any) => c.id === dbxId);
    if (dbxFound) {
      return {
        id: dbxFound.id,
        catalogId: trimmedId,
        title: `${dbxFound.title} (Databricks Cheat Sheet)`,
        category: "Cheat Sheets",
        domain: dbxFound.domainTitle || "Databricks",
        href: "/cheat-sheet",
        badge: dbxFound.tag || "Databricks",
        summary: dbxFound.description || dbxFound.title,
        details: {
          problem: dbxFound.title,
          solution: dbxFound.code || dbxFound.command,
          whyItMatters: dbxFound.whyItMatters || dbxFound.notes,
          impact: dbxFound.tag,
        },
      };
    }
  }

  // 8. FINOPS COST PLAYBOOKS (cost-playbook-*)
  if (trimmedId.startsWith("cost-playbook-")) {
    const playbooks = await getCostPlaybooks();
    const idx = parseInt(trimmedId.replace(/^cost-playbook-/, ""), 10) - 1;
    const found = playbooks[idx];
    if (found) {
      return {
        id: `cost-${idx + 1}`,
        catalogId: trimmedId,
        title: `${found.title} (FinOps Cost Playbook)`,
        category: "Architecture",
        domain: "FinOps",
        href: "/modern-stack?tab=cost",
        badge: found.savings ? found.savings.split("(")[0].trim() : "FinOps",
        summary: found.summary,
        details: {
          description: found.summary,
          savings: found.savings,
          code: found.code,
        },
      };
    }
  }

  // 9. COMPANY PROFILES (company-*)
  if (trimmedId.startsWith("company-") || categoryHint === "Companies") {
    const compId = trimmedId.replace(/^company-/, "");
    const companies = await getCompanies();
    const found = companies.find((c) => c.id === compId || c.name.toLowerCase().includes(compId.toLowerCase()));
    if (found) {
      return {
        id: found.id,
        catalogId: trimmedId,
        title: `${found.name} — GCC Tech Profile`,
        category: "Companies",
        domain: found.tier || "Enterprise GCC",
        href: "/company-research",
        badge: found.tier || "GCC",
        summary: found.keyChallenges,
        details: {
          tier: found.tier,
          location: found.location,
          seniorDeSalary: found.seniorDeSalary,
          architectSalary: found.architectSalary,
          stack: found.stack || [],
          interviewFocus: found.interviewFocus || [],
          keyChallenges: found.keyChallenges,
          sampleQuestions: found.sampleQuestions || [],
        },
      };
    }
  }

  // 10. LEARNING PATHS (path-*)
  if (trimmedId.startsWith("path-")) {
    const pId = trimmedId.replace(/^path-/, "");
    const paths = await getLearningPaths();
    const found = paths.find((p) => p.id === pId);
    if (found) {
      return {
        id: found.id,
        catalogId: trimmedId,
        title: `${found.title} (${found.weeks} Weeks)`,
        category: "Learning Paths",
        domain: "Learning Paths",
        href: `/learning-paths?id=${found.id}`,
        badge: `${found.weeks}w Roadmap`,
        summary: found.description,
        details: {
          description: found.description,
          keyPoints: found.skills || [],
        },
      };
    }
  }

  return null;
}

/**
 * Resolves a batch of knowledge base items by ID.
 */
export async function resolveKnowledgeItemsBatch(
  catalogIds: string[]
): Promise<Record<string, ResolvedKnowledgeItem>> {
  const results: Record<string, ResolvedKnowledgeItem> = {};
  await Promise.all(
    catalogIds.map(async (cid) => {
      try {
        const item = await resolveKnowledgeItem(cid);
        if (item) {
          results[cid] = item;
        }
      } catch (err) {
        console.warn("[content-resolver] Failed to resolve catalog item:", cid, err);
      }
    })
  );
  return results;
}
