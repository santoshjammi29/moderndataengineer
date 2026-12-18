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

import idAliasesJson from "@/data/id-aliases.json";

const QA_ID_ALIASES = idAliasesJson as Record<string, string>;

export function resolveCanonicalQaId(rawId: string): string {
  return QA_ID_ALIASES[rawId] || rawId;
}

async function loadShardedCollection<T>(
  collection: "qa" | "scenarios",
  localFallbackFiles: string[]
): Promise<{ items: T[]; complete: boolean }> {
  const manifest = await getArtifactManifest();
  const shardEntries = manifest?.collections?.[collection]?.shards;
  const shardPaths = shardEntries?.map((entry) => entry.key).filter(Boolean);
  if (shardPaths && shardPaths.length > 0) {
    const results: T[] = [];
    const failedPaths: string[] = [];
    // Load in bounded batches of 6 to avoid Worker memory spikes
    for (let i = 0; i < shardPaths.length; i += 6) {
      const slice = shardPaths.slice(i, i + 6);
      const batch = await Promise.all(
        slice.map((p) => fetchRuntimeArtifactJson<T[]>(p))
      );
      batch.forEach((chunk, idx) => {
        if (Array.isArray(chunk)) {
          results.push(...chunk);
        } else {
          failedPaths.push(slice[idx]);
        }
      });
    }
    // Retry any missing shards once before accepting or marking incomplete (MDE-67)
    let remainingFailed = 0;
    if (failedPaths.length > 0) {
      const retryBatch = await Promise.all(
        failedPaths.map((p) => fetchRuntimeArtifactJson<T[]>(p))
      );
      for (const chunk of retryBatch) {
        if (Array.isArray(chunk)) results.push(...chunk);
        else remainingFailed++;
      }
    }
    if (results.length > 0) {
      return { items: results, complete: remainingFailed === 0 };
    }
  }

  const localChunks = await Promise.all(localFallbackFiles.map((f) => readLocalDataJson<T>(f)));
  const items = localChunks.flat();
  return { items, complete: items.length > 0 };
}

// Memory caches for resolved datasets (never cache unsettled cross-request Promises or incomplete loads in Workers)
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

export async function getAllQuestions(): Promise<UnifiedQuestion[]> {
  if (!questionsValue) {
    const { items, complete } = await loadShardedCollection<UnifiedQuestion>("qa", [
      "questions.json",
      "data_de.json",
      "data_personalised.json",
    ]);
    if (complete) questionsValue = items;
    return items;
  }
  return questionsValue;
}

export async function getAllArchitectureScenarios(): Promise<ArchitectureQuestion[]> {
  if (!archValue) {
    const { items, complete } = await loadShardedCollection<ArchitectureQuestion>("scenarios", [
      "data_architecture.json",
    ]);
    if (complete) archValue = items;
    return items;
  }
  return archValue;
}

async function getQuestions(): Promise<UnifiedQuestion[]> {
  return getAllQuestions();
}

async function getArchitecture(): Promise<ArchitectureQuestion[]> {
  return getAllArchitectureScenarios();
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
        href: `/whiteboards?diagram=${encodeURIComponent(found.id)}`,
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
    const rawQId = trimmedId.replace(/^qa-/, "");
    const qId = resolveCanonicalQaId(rawQId);
    const questions = await getQuestions();
    const found = questions.find((q) => q.id === qId || q.id === rawQId || `qa-${q.id}` === trimmedId);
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
  if (trimmedId.startsWith("code-") || categoryHint === "Code Practice" || categoryHint === "Coding Problems") {
    const code = await getCodePractice();
    let foundItem: CodeSheetItem | undefined;
    let language = "Code Practice";
    let matchedLangKey = "pyspark";

    for (const [lang, items] of Object.entries(code)) {
      foundItem = items.find(
        (it) =>
          it.id === trimmedId ||
          `code-${lang}-${it.id}` === trimmedId ||
          trimmedId.endsWith(`-${it.id}`)
      );
      if (foundItem) {
        language = lang.toUpperCase();
        matchedLangKey = lang;
        break;
      }
    }

    if (foundItem) {
      const codeHref =
        matchedLangKey === "dbx100"
          ? `/code-practice/databricks?id=${encodeURIComponent(foundItem.id)}`
          : `/code-practice?db=${encodeURIComponent(matchedLangKey)}&id=${encodeURIComponent(foundItem.id)}&mode=practice`;
      return {
        id: foundItem.id,
        catalogId: trimmedId,
        title: foundItem.title,
        category: "Coding Problems",
        difficulty: String(foundItem.level),
        domain: foundItem.category || language,
        href: codeHref,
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
        href: "/code-practice?tab=matrix",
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
  if (trimmedId.startsWith("cheat-") || trimmedId.startsWith("dbx-cheat-") || categoryHint === "Cheat Sheets" || categoryHint === "Troubleshooting") {
    const { core, dbx } = await getCheatsheets();
    const cId = trimmedId.replace(/^cheat-/, "");
    const coreFound = core.find((c) => c.id === cId);
    if (coreFound) {
      return {
        id: coreFound.id,
        catalogId: trimmedId,
        title: coreFound.title,
        category: "Troubleshooting",
        domain: coreFound.category,
        href: `/cheat-sheet?id=${encodeURIComponent(coreFound.id)}`,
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
        category: "Troubleshooting",
        domain: dbxFound.domainTitle || "Databricks",
        href: `/cheat-sheet?tab=databricks&id=${encodeURIComponent(dbxFound.id)}`,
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
        href: `/company-research?id=${encodeURIComponent(found.id)}`,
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
        href: `/guided-learning?tab=curricula&id=${encodeURIComponent(found.id)}`,
        badge: `${found.weeks}w Roadmap`,
        summary: found.description,
        details: {
          description: found.description,
          keyPoints: found.skills || [],
        },
      };
    }
  }

  // 11. INTERACTIVE SIMULATORS (sim-*) (MDE-16)
  if (trimmedId.startsWith("sim-") || categoryHint === "Simulators") {
    const SIMULATOR_DETAILS: Record<string, ResolvedKnowledgeItem> = {
      "sim-shuffle": {
        id: "sim-shuffle",
        catalogId: "sim-shuffle",
        title: "Simulator: Spark Shuffle & Partition Estimator",
        category: "Simulators",
        domain: "Spark Performance",
        href: "/modern-stack?tab=simulators#simulators",
        badge: "Interactive Tool",
        summary: "Interactive partition and memory calculation for large Apache Spark shuffle stages.",
        details: {
          description: "Estimate optimal shuffle partition counts, per-task spill thresholds, and target 128–256 MB partition sizing for wide transformations in Apache Spark.",
          keyPoints: [
            "Computes recommended spark.sql.shuffle.partitions from total shuffle volume and target partition size.",
            "Highlights spill risk against executor memory fraction and off-heap overhead.",
            "Compare static shuffle partitions against AQE dynamic coalescing.",
          ],
        },
      },
      "sim-delta": {
        id: "sim-delta",
        catalogId: "sim-delta",
        title: "Simulator: Iceberg vs Delta Decision Tree",
        category: "Simulators",
        domain: "Lakehouse Table Formats",
        href: "/modern-stack?tab=simulators#simulators",
        badge: "Interactive Tool",
        summary: "Decision engine for choosing between Apache Iceberg and Delta Lake table formats.",
        details: {
          description: "Interactive architecture decision tree evaluating Delta Lake (UniForm, Liquid Clustering, Deletion Vectors) vs Apache Iceberg (hidden partitioning, multi-engine catalogs).",
          keyPoints: [
            "Evaluates primary compute engines (Databricks, Snowflake, Trino, Fabric, Spark).",
            "Weighs catalog lock-in, streaming CDC merge patterns, and governance needs.",
            "Outputs concrete architectural trade-offs and migration guidance.",
          ],
        },
      },
      "sim-cost": {
        id: "sim-cost",
        catalogId: "sim-cost",
        title: "Simulator: Serverless Cloud Cost Calculator",
        category: "Simulators",
        domain: "Lakehouse FinOps",
        href: "/modern-stack?tab=simulators#simulators",
        badge: "Interactive Tool",
        summary: "Cloud compute and storage cost estimation across Azure, AWS, and GCP data workloads.",
        details: {
          description: "Model monthly FinOps spend across serverless SQL warehouses, Photon clusters, object storage tiers, and cross-AZ/egress transfer.",
          keyPoints: [
            "Estimates DBU/CU burn rate by workload concurrency and auto-stop windows.",
            "Compares Spot vs On-Demand compute and hot vs cool object storage.",
            "Identifies top cost levers for Lakehouse FinOps optimization.",
          ],
        },
      },
      "sim-spark-engine": {
        id: "sim-spark-engine",
        catalogId: "sim-spark-engine",
        title: "Spark Engine & Execution Simulator",
        category: "Simulators",
        domain: "Spark Internals",
        href: "/spark-engine",
        badge: "Engine",
        summary: "Visual runtime simulator for Catalyst optimizer, Tungsten off-heap memory, and AQE execution.",
        details: {
          description: "Step through logical-to-physical Catalyst planning, whole-stage codegen, Tungsten binary memory management, and Adaptive Query Execution runtime re-optimization.",
          keyPoints: [
            "Visualizes parsed, analyzed, optimized, and physical Spark execution plans.",
            "Demonstrates broadcast hash join switching and skew join splitting under AQE.",
            "Maps executor heap, execution/storage unified memory, and off-heap overhead.",
          ],
        },
      },
    };
    if (SIMULATOR_DETAILS[trimmedId]) {
      return SIMULATOR_DETAILS[trimmedId];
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
