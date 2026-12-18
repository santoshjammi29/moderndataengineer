import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import MiniSearch from 'minisearch';
import dataConceptsJson from '../src/data/json/data_concepts.json';
import dataCheatsheetJson from '../src/data/json/data_cheatsheet.json';
import databricksCheatsheetsJson from '../src/data/json/databricks_cheatsheets.json';
import dataPathsJson from '../src/data/json/data_paths.json';
import companyProfilesJson from '../src/data/json/company_profiles.json';
import dataPysparkJson from '../src/data/json/data_pyspark.json';
import dataSparksqlJson from '../src/data/json/data_sparksql.json';
import dataMssqlJson from '../src/data/json/data_mssql.json';
import dataPythonJson from '../src/data/json/data_python.json';
import modernBlueprintsJson from '../src/data/json/modern_blueprints.json';
import modernConceptsJson from '../src/data/json/modern_concepts.json';
import modernCodeMatrixJson from '../src/data/json/modern_code_matrix.json';
import modernCostPlaybooksJson from '../src/data/json/modern_cost_playbooks.json';
import modernStackJson from '../src/data/json/modern_stack.json';
import databricks100Json from '../src/data/json/databricks_100.json';
import { GUIDED_TOPICS } from '../src/data/guided-learning-topics';
import { architectureDiagrams } from '../src/data/diagrams';
import { PRODUCTION_DEEP_DIVES } from '../src/data/production-deep-dives-data';
import { SDLC_PHASES, SDLC_LIFECYCLE_GATES } from '../src/data/sdlc-lifecycle-data';

const CONTENT_DIR = path.join(process.cwd(), 'content');
const DATA_JSON_DIR = path.join(process.cwd(), 'src', 'data', 'json');
const R2_OUT_DIR = path.join(process.cwd(), '.build-artifacts', 'r2');
const SHARD_SIZE = 200;

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function hashContent(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function readJsonFolder<T>(subpath: string): T[] {
  const fullPath = path.join(CONTENT_DIR, subpath);
  if (!fs.existsSync(fullPath)) return [];
  const files = fs.readdirSync(fullPath, { recursive: true }).filter((f) => String(f).endsWith('.json'));
  const results: T[] = [];
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(fullPath, String(file)), 'utf-8'));
    if (Array.isArray(raw)) results.push(...raw);
    else results.push(raw);
  }
  return results;
}

function normalizeCoordinate(coord: unknown, blockNum: number): string {
  if (typeof coord === 'string' && coord.trim()) return coord.trim();
  if (coord && typeof coord === 'object') {
    const parts = Object.values(coord as Record<string, unknown>)
      .map((v) => String(v ?? '').trim())
      .filter(Boolean);
    if (parts.length > 0) return parts.join(' / ');
  }
  return `Block ${blockNum}`;
}

function loadQaItems(): { items: any[]; aliases: Record<string, string> } {
  const fromContent = readJsonFolder<any>('qa-bank');
  if (fromContent.length > 0) return { items: fromContent, aliases: {} };

  // Read data_de.json and questions.json BEFORE questions_unified_cleaned.json so
  // substantively upgraded or newly authored entries in active banks win over stale unified copies.
  const byId = new Map<string, any>();

  const candidateFiles = [
    { file: 'questions.json', defaultSourceDb: 'fabric_pbi', defaultSourceLabel: 'Fabric & PBI' },
    { file: 'data_de.json', defaultSourceDb: 'general', defaultSourceLabel: 'Data Engineering' },
    { file: 'data_personalised.json', defaultSourceDb: 'personalised', defaultSourceLabel: 'Behavioural & Defence' },
    { file: 'questions_unified_cleaned.json', defaultSourceDb: 'fabric_pbi', defaultSourceLabel: 'Unified Q&A' },
  ];

  for (const { file, defaultSourceDb, defaultSourceLabel } of candidateFiles) {
    const fullPath = path.join(DATA_JSON_DIR, file);
    if (!fs.existsSync(fullPath)) continue;
    try {
      const raw = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
      if (Array.isArray(raw)) {
        for (const q of raw) {
          if (!q || !q.id) continue;
          const existing = byId.get(q.id);
          // Keep existing if it already exists and has richer structured fields or came from an active source
          if (existing) continue;
          byId.set(q.id, {
            id: q.id,
            question: q.question || '',
            answer: q.answer || '',
            difficulty: q.difficulty || 'HARD',
            category: q.category || q.topic || 'General',
            categoryLabel: q.categoryLabel || q.category || 'General',
            niche: typeof q.niche === 'string' ? q.niche : (typeof q.topic === 'string' ? q.topic : ''),
            domain: q.domain || q.category || 'General Data Engineering',
            subdomain: typeof q.subdomain === 'string' ? q.subdomain : (typeof q.niche === 'string' ? q.niche : ''),
            source: q.source || 'Core Architect',
            sourceDb: q.sourceDb || defaultSourceDb,
            sourceLabel: q.sourceLabel || defaultSourceLabel,
            code: q.code || '',
            tags: Array.isArray(q.tags) ? q.tags : (typeof q.niche === 'string' && q.niche ? [q.niche] : []),
            rubricPoints: q.rubricPoints || [],
            companyTargets: q.companyTargets || [],
            sources: Array.isArray(q.sources) ? q.sources : [],
            topic: q.category || (typeof q.niche === 'string' ? q.niche : '') || 'General',
            problemId: q.problemId,
            oralAnswer: q.oralAnswer,
            misconception: q.misconception,
            followUps: q.followUps,
          });
        }
      }
    } catch (err) {
      console.warn(`Could not read ${file}:`, err);
    }
  }

  // Deduplicate equivalent normalized prompts while recording canonical ID aliases for existing bookmarks/links (MDE-21)
  const byPrompt = new Map<string, any>();
  const aliases: Record<string, string> = {};
  for (const item of byId.values()) {
    const key = String(item.question || '').trim().toLowerCase();
    if (!key) continue;
    const existing = byPrompt.get(key);
    if (!existing) {
      byPrompt.set(key, item);
      continue;
    }
    const existingScore = (existing.answer?.length || 0) + (existing.id.startsWith('scraped-') ? -50 : 0);
    const currentScore = (item.answer?.length || 0) + (item.id.startsWith('scraped-') ? -50 : 0);
    if (currentScore > existingScore) {
      aliases[existing.id] = item.id;
      byPrompt.set(key, item);
    } else {
      aliases[item.id] = existing.id;
    }
  }

  return { items: Array.from(byPrompt.values()), aliases };
}

function loadScenarioItems(): any[] {
  const fromContent = readJsonFolder<any>('scenarios');
  if (fromContent.length > 0) return fromContent;

  const seen = new Set<string>();
  const items: any[] = [];

  const fullPath = path.join(DATA_JSON_DIR, 'data_architecture.json');
  if (fs.existsSync(fullPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
      if (Array.isArray(raw)) {
        for (const s of raw) {
          if (!s || !s.id || seen.has(s.id)) continue;
          seen.add(s.id);
          items.push({
            id: s.id,
            source: s.source || 'Architecture Hub',
            category: s.category || s.niche || 'General Architecture',
            niche: s.niche || s.category || '',
            difficulty: s.difficulty || 'ARCHITECT',
            question: s.question || s.title || s.problemStatement || '',
            answer: s.answer || s.architectureSolution || '',
            title: s.question || s.title || `Scenario ${s.id}`,
            problemStatement: s.question || s.problemStatement || '',
            constraints: s.constraints || [],
            sizingMath: s.sizingMath,
            alternatives: s.alternatives,
            constraintShock: s.constraintShock,
            rubric: s.rubric,
            problemId: s.problemId,
            architectureSolution: s.answer || s.architectureSolution || '',
            tradeoffs: s.tradeoffs || [],
            blueprintId: s.blueprintId,
            sources: Array.isArray(s.sources) ? s.sources : [],
          });
        }
      }
    } catch (err) {
      console.warn('Could not read data_architecture.json:', err);
    }
  }

  // Load all 5 Extreme Architect Question blocks so every block is discoverable & searchable
  for (let b = 1; b <= 5; b++) {
    const blockPath = path.join(DATA_JSON_DIR, `extreme_architect_questions_block${b}.json`);
    if (!fs.existsSync(blockPath)) continue;
    try {
      const raw = JSON.parse(fs.readFileSync(blockPath, 'utf-8'));
      if (Array.isArray(raw)) {
        for (const ex of raw) {
          if (!ex || !ex.id || seen.has(ex.id)) continue;
          seen.add(ex.id);
          const negConstraints = Array.isArray(ex.negative_constraints)
            ? ex.negative_constraints
            : ex.constraints || [];
          const solutionParts = [
            ex.technical_depth_rationale ? `### Architecture Rationale\n${ex.technical_depth_rationale}` : '',
            ex.expected_solution_path ? `### Defensible Solution Path\n${ex.expected_solution_path}` : '',
            ex.sizingMath ? `### Worked Sizing & Capacity Math\n${ex.sizingMath}` : '',
            ex.failure_mode ? `### Failure Boundary & Recovery\n${ex.failure_mode}` : '',
            ex.constraintShock?.prompt
              ? `### Mid-Interview Constraint Shock\n**Change:** ${ex.constraintShock.prompt}\n\n**Impact:** ${ex.constraintShock.impact}`
              : '',
            ex.rubric
              ? `### Scoring Guide\n- **Basic:** ${ex.rubric.basic}\n- **Strong:** ${ex.rubric.strong}\n- **Architect:** ${ex.rubric.architect}`
              : '',
          ].filter(Boolean);
          const combinedAnswer = ex.answer || solutionParts.join('\n\n');
          items.push({
            id: ex.id,
            source: `Extreme Architect Block ${b}`,
            category: ex.domain || 'Extreme Architect Scenarios',
            niche: normalizeCoordinate(ex.coordinate, b),
            difficulty: 'ARCHITECT',
            question: ex.title ? `${ex.title}: ${ex.question}` : ex.question || ex.id,
            answer: combinedAnswer,
            title: ex.title || ex.question || ex.id,
            problemStatement: ex.question || '',
            constraints: negConstraints,
            sizingMath: ex.sizingMath,
            alternatives: ex.alternatives,
            constraintShock: ex.constraintShock,
            rubric: ex.rubric,
            architectureSolution: combinedAnswer,
            sources: Array.isArray(ex.sources) ? ex.sources : [],
          });
        }
      }
    } catch (err) {
      console.warn(`Could not read extreme_architect_questions_block${b}.json:`, err);
    }
  }

  return items;
}

function loadConceptItems(): any[] {
  const fromContent = readJsonFolder<any>('concepts');
  if (fromContent.length > 0) return fromContent;

  const fullPath = path.join(DATA_JSON_DIR, 'data_concepts.json');
  if (!fs.existsSync(fullPath)) return [];

  const seen = new Set<string>();
  const items: any[] = [];
  try {
    const raw = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
    if (Array.isArray(raw)) {
      for (const c of raw) {
        if (!c || !c.id || seen.has(c.id)) continue;
        seen.add(c.id);
        items.push({
          id: c.id,
          term: c.term || '',
          category: c.category || 'General',
          difficulty: c.difficulty || 'Senior',
          definition: c.definition || c.summary || '',
          explanation: c.explanation || c.internals || '',
          parentId: c.parentId ?? null,
          summary: c.definition || c.summary || '',
          internals: c.explanation || c.internals || '',
          relatedTerms: c.relatedTerms || c.keyPoints || [],
          keyPoints: c.keyPoints || [],
          sources: Array.isArray(c.sources) ? c.sources : [],
        });
      }
    }
  } catch (err) {
    console.warn('Could not read data_concepts.json:', err);
  }
  return items;
}

function shardCollection<T extends Record<string, any>>(name: string, items: T[], partitionField?: keyof T) {
  const collectionDir = path.join(R2_OUT_DIR, 'shards', name);
  ensureDir(collectionDir);

  const shards: Array<{ index: number; key: string; count: number; hash: string }> = [];
  const totalShards = Math.ceil(items.length / SHARD_SIZE);

  for (let i = 0; i < totalShards; i++) {
    const slice = items.slice(i * SHARD_SIZE, (i + 1) * SHARD_SIZE);
    const serialized = JSON.stringify(slice);
    const hash = hashContent(serialized);
    const fileName = `shard-${i}.${hash}.json`;
    fs.writeFileSync(path.join(collectionDir, fileName), serialized);
    shards.push({ index: i, key: `shards/${name}/${fileName}`, count: slice.length, hash });
  }

  const byCategory: Record<string, number[]> = {};
  if (partitionField) {
    items.forEach((item, idx) => {
      const cat = String(item[partitionField] || 'general');
      const shardIdx = Math.floor(idx / SHARD_SIZE);
      if (!byCategory[cat]) byCategory[cat] = [];
      if (!byCategory[cat].includes(shardIdx)) byCategory[cat].push(shardIdx);
    });
  }

  return { totalItems: items.length, shardSize: SHARD_SIZE, totalShards, shards, byCategory };
}

function isWebAllowedArtifact(src: string): boolean {
  const normalized = src.toLowerCase();
  const base = path.basename(normalized);
  // PDFs (docs/pdf/) and Visual Atlas .webp assets (assets/whiteboards/, assets/cheatsheets/)
  // are repository-only and must never be copied into web/R2 artifacts.
  if (normalized.endsWith('.pdf') || base === 'pdf') return false;
  if (normalized.endsWith('.webp')) return false;
  if (base === 'blueprints' || base === 'diagrams') return false;
  return true;
}

function copyStaticDirectory(srcSubdir: string, destSubdir: string) {
  // Check content dir first, then public dir fallback
  let src = path.join(CONTENT_DIR, srcSubdir);
  if (!fs.existsSync(src)) {
    src = path.join(process.cwd(), 'public', srcSubdir);
  }
  const dest = path.join(R2_OUT_DIR, destSubdir);
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  fs.cpSync(src, dest, { recursive: true, filter: isWebAllowedArtifact });
}

function syncResearchTrackCache(concepts: any[], qaItems: any[], scenarios: any[]) {
  const cachePath = path.join(process.cwd(), 'src', 'data', 'guided-topics-cache.json');
  const cache = JSON.parse(fs.readFileSync(cachePath, 'utf-8')) as Record<string, any[]>;
  const sourcedConcepts = concepts.filter((item) => String(item.id).startsWith('research-concept-'));
  const sourcedQa = qaItems.filter((item) => String(item.id).startsWith('research-qa-'));
  const sourcedScenarios = scenarios.filter((item) => String(item.id).startsWith('research-arch-'));
  const normalizeDifficulty = (value: string) => {
    const difficulty = String(value || '').toUpperCase();
    if (['EASY', 'BEGINNER', 'FOUNDATIONAL'].includes(difficulty)) return 'EASY';
    if (['MEDIUM', 'INTERMEDIATE'].includes(difficulty)) return 'MEDIUM';
    if (['HARD', 'ADVANCED', 'SENIOR'].includes(difficulty)) return 'HARD';
    return 'ARCHITECT';
  };
  const items = [
    ...sourcedConcepts.map((item) => ({
      id: item.id, type: 'concept', difficulty: normalizeDifficulty(item.difficulty), title: item.term,
      body: `${item.definition || ''}\n\n${item.explanation || ''}`, keyPoints: item.keyPoints || [],
      category: item.category, sourceLabel: 'Key Concepts',
      sourceHref: `/concepts?category=${encodeURIComponent(item.category || '')}&term=${encodeURIComponent(item.term || '')}`,
    })),
    ...sourcedQa.map((item) => ({
      id: item.id, type: 'qa', difficulty: normalizeDifficulty(item.difficulty), title: item.question, body: item.answer,
      category: item.category, niche: item.niche, sourceLabel: item.sourceLabel || 'Q&A Prep',
      sourceHref: `/qa-prep?card=${encodeURIComponent(item.id)}`,
    })),
    ...sourcedScenarios.map((item) => ({
      id: item.id, type: 'architecture', difficulty: normalizeDifficulty(item.difficulty),
      title: item.question || item.title || item.id, body: item.answer || item.architectureSolution || '',
      category: item.category, niche: item.niche, sourceLabel: item.source || 'Architecture Hub',
      sourceHref: `/architecture?card=${encodeURIComponent(item.id)}`,
    })),
  ];
  if (items.length) {
    cache['agentic-data-platform'] = items;
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
  }
}

function run() {
  console.log('--- Sharding & Search Index Generation ---');
  if (fs.existsSync(R2_OUT_DIR)) fs.rmSync(R2_OUT_DIR, { recursive: true, force: true });
  ensureDir(R2_OUT_DIR);

  const { items: qaItems, aliases: qaAliases } = loadQaItems();
  const scenarioItems = loadScenarioItems();
  const conceptItems = loadConceptItems();

  fs.writeFileSync(
    path.join(process.cwd(), 'src', 'data', 'id-aliases.json'),
    JSON.stringify(qaAliases, null, 2)
  );
  console.log(`Loaded items: ${qaItems.length} QA (${Object.keys(qaAliases).length} deduplicated aliases), ${scenarioItems.length} Scenarios, ${conceptItems.length} Concepts`);

  const manifest = {
    version: process.env.GITHUB_SHA?.slice(0, 12) || process.env.ARTIFACT_VERSION || 'local',
    generatedAt: new Date().toISOString(),
    collections: {
      qa: shardCollection('qa', qaItems, 'domain'),
      scenarios: shardCollection('scenarios', scenarioItems, 'category'),
      concepts: shardCollection('concepts', conceptItems, 'category'),
    },
  };

  console.log('Building MiniSearch inverted search index...');
  const miniSearch = new MiniSearch({
    fields: ['title', 'question', 'term', 'summary', 'tags', 'domain', 'body', 'category'],
    storeFields: [
      'id', 'title', 'type', 'href', 'domain', 'difficulty', 'category', 'page',
      'badge', 'snippet', 'iconType', 'topicKey', 'topicLabel', 'topicIcon',
      'topicDescription', 'topicExecutiveSummary'
    ],
    searchOptions: { boost: { title: 4, term: 4, question: 3, tags: 2, category: 1.5 }, fuzzy: 0.2, prefix: true },
  });

  const searchDocs: any[] = [];
  const addDoc = (doc: Record<string, any>) => {
    const title = String(doc.title || '');
    const body = String(doc.body || doc.summary || doc.description || '');
    searchDocs.push({
      ...doc,
      title,
      summary: String(doc.summary || ''),
      body,
      tags: Array.isArray(doc.tags) ? doc.tags.join(' ') : String(doc.tags || ''),
      domain: String(doc.domain || ''),
      category: String(doc.category || ''),
      snippet: String(doc.snippet || body).replace(/\\s+/g, ' ').trim().slice(0, 220),
    });
  };

  GUIDED_TOPICS.forEach((topic) => addDoc({
    id: `topic-${topic.key}`, type: 'topic', title: topic.label,
    category: 'Guided Track', page: 'Guided Learning', href: `/guided-learning?topic=${topic.key}`,
    domain: topic.domain, tags: [topic.key, topic.domain, ...(topic.sources || []).map((source) => source.title)], body: `${topic.description} ${topic.executiveSummary} ${(topic.sources || []).map((source) => source.title).join(' ')}`,
    badge: `Track · ${topic.domain}`, iconType: 'sparkles',
    topicKey: topic.key, topicLabel: topic.label, topicIcon: topic.icon,
    topicDescription: topic.description, topicExecutiveSummary: topic.executiveSummary,
  }));

  qaItems.forEach((q) => addDoc({
    id: `qa-${q.id}`, type: 'qa', title: q.question, question: q.question,
    category: 'Q&A Prep', page: 'Q&A Prep Hub',
    href: `/qa-prep?category=${encodeURIComponent(q.category || 'ALL')}&card=${encodeURIComponent(q.id)}`,
    domain: q.domain || q.category, difficulty: q.difficulty, badge: q.difficulty,
    tags: [q.category, q.niche, q.domain, q.sourceLabel, ...(q.sources || []).map((source: any) => source.title)].filter(Boolean),
    body: (q.answer || '').slice(0, 300), iconType: 'message',
  }));

  scenarioItems.forEach((item) => addDoc({
    id: `arch-${item.id}`, type: 'scenario', title: item.question || item.title || `Scenario ${item.id}`,
    category: 'Architecture', page: 'Architecture Hub',
    href: `/architecture?category=${encodeURIComponent(item.category || 'ALL')}&card=${encodeURIComponent(item.id)}`,
    domain: item.category, difficulty: item.difficulty, badge: item.difficulty,
    tags: [item.niche, item.source, ...(item.sources || []).map((source: any) => source.title)].filter(Boolean), body: (item.answer || item.problemStatement || '').slice(0, 300),
    iconType: 'cpu',
  }));

  conceptItems.forEach((item) => addDoc({
    id: `concept-${item.id}`, type: 'concept', title: item.term,
    category: 'Concepts', page: 'Key Concepts',
    href: `/concepts?tab=concepts&category=${encodeURIComponent(item.category)}&term=${encodeURIComponent(item.term)}`,
    domain: item.category, difficulty: item.difficulty, badge: item.difficulty,
    tags: [...(item.keyPoints || []), ...(item.relatedTerms || []), ...(item.sources || []).map((source: any) => source.title)], body: `${item.definition || ''} ${item.explanation || ''}`.slice(0, 300),
    iconType: 'book',
  }));

  const codeGroups = [
    { items: dataMssqlJson as any[], label: 'SQL (T-SQL)', db: 'mssql' },
    { items: dataPythonJson as any[], label: 'Python', db: 'python' },
    { items: dataPysparkJson as any[], label: 'PySpark', db: 'pyspark' },
    { items: dataSparksqlJson as any[], label: 'Spark SQL', db: 'sparksql' },
  ];
  codeGroups.forEach(({ items, label, db }) => items.forEach((item) => addDoc({
    id: `code-${db}-${item.id}`, type: 'code', title: `${item.title} (${label})`,
    category: 'Coding Problems', page: 'Coding Problems',
    href: `/code-practice?db=${db}&id=${encodeURIComponent(item.id)}&mode=practice`,
    domain: item.category || label, difficulty: item.level, badge: item.level || 'PROD',
    tags: [label, db, item.level, item.category, item.problemId, item.use_case].filter(Boolean),
    body: `${item.brief || item.description || ''} ${item.orderingRule || ''} ${item.use_case || ''} ${(item.notes || []).join(' ')}`.slice(0, 420),
    iconType: 'terminal',
  })));

  (dataCheatsheetJson as any[]).forEach((item) => addDoc({
    id: `cheat-${item.id}`, type: 'cheat', title: `${item.title} — ${item.category}`,
    category: 'Troubleshooting', page: 'Troubleshooting', href: `/cheat-sheet?id=${item.id}`,
    domain: item.category, badge: item.impact || 'PROD',
    tags: [...(item.tags || []), item.problemId, item.symptom].filter(Boolean),
    body: `${item.symptom || ''} ${item.problem || ''} ${item.evidence || ''} ${item.solution || ''} ${item.whyItMatters || ''}`.slice(0, 420),
    iconType: 'terminal',
  }));

  const dbxCards = (databricksCheatsheetsJson as any)?.cards || [];
  dbxCards.forEach((item: any) => addDoc({
    id: `dbx-cheat-${item.id}`, type: 'cheat', title: `${item.title} (Databricks)`,
    category: 'Troubleshooting', page: 'Troubleshooting', href: `/cheat-sheet?tab=databricks&id=${encodeURIComponent(item.id)}`,
    domain: item.domainTitle || 'Databricks', badge: item.tag || 'PROD',
    tags: [item.domain, item.tag, 'databricks'].filter(Boolean), body: `${item.title || ''} ${item.tag || ''}`,
    iconType: 'terminal',
  }));

  (modernBlueprintsJson as any[]).forEach((item) => addDoc({
    id: `bp-${item.id}`, type: 'blueprint', title: item.title,
    category: 'Platform Choices', page: 'Platform Choices', href: '/modern-stack?tab=blueprints',
    domain: item.category, badge: item.category,
    tags: item.tags || [], body: `${item.category || ''} ${item.costEstimate || ''}`, iconType: 'cpu',
  }));

  (modernCodeMatrixJson as any[]).forEach((item, idx) => addDoc({
    id: `matrix-pattern-${idx + 1}`,
    type: 'matrix',
    title: `${item.topic} (Compare Code)`,
    category: 'Compare Code',
    page: 'Compare Code',
    href: '/code-practice?tab=matrix',
    domain: 'Compare Code',
    badge: 'Matrix',
    tags: [item.topic, 'polars', 'pyspark', 'duckdb', 'snowflake', 'bigquery', 'trino', 'delta', 'iceberg'],
    body: `${item.topic} comparative implementation across Polars, PySpark, DuckDB, Snowflake, BigQuery, and Trino.`,
    iconType: 'terminal',
  }));

  (modernCostPlaybooksJson as any[]).forEach((item, idx) => addDoc({
    id: `cost-playbook-${idx + 1}`,
    type: 'finops',
    title: `${item.title} (FinOps)`,
    category: 'Architecture',
    page: 'Modern Stack',
    href: '/modern-stack?tab=cost',
    domain: 'FinOps Playbooks',
    badge: item.savings.split('(')[0].trim(),
    tags: [item.title, 'finops', 'cost reduction', 'cloud storage', 'compute optimization', 'dbu', 'warehouse'],
    body: `${item.summary} ${item.savings}`,
    iconType: 'flame',
  }));

  architectureDiagrams.forEach((item: any) => addDoc({
    id: `diagram-${item.id}`, type: 'diagram', title: `${item.title} (Whiteboard)`,
    category: 'Blueprints', page: 'Whiteboards', href: `/whiteboards?diagram=${encodeURIComponent(item.id)}`,
    domain: item.category, badge: 'Whiteboard',
    tags: [...(item.tags || []), 'whiteboard', 'diagram', 'blueprint', 'architecture'],
    body: `${item.subtitle || ''} ${item.description || ''} ${(item.keyPoints || []).join(' ')}`,
    iconType: 'layout',
  }));

  const simulators = [
    { id: 'sim-shuffle', title: 'Simulator: Spark Shuffle & Partition Estimator', href: '/modern-stack#simulators', description: 'Interactive partition and memory calculation for large Apache Spark shuffle stages.', tags: ['spark', 'shuffle', 'partition', 'memory', 'estimator', 'calculator'] },
    { id: 'sim-delta', title: 'Simulator: Iceberg vs Delta Decision Tree', href: '/modern-stack#simulators', description: 'Decision engine for choosing between Apache Iceberg and Delta Lake table formats.', tags: ['iceberg', 'delta', 'decision', 'tree', 'lakehouse', 'table format', 'simulator'] },
    { id: 'sim-cost', title: 'Simulator: Serverless Cloud Cost Calculator', href: '/modern-stack#simulators', description: 'Cloud compute and storage cost estimation across Azure, AWS, and GCP data workloads.', tags: ['cost', 'calculator', 'serverless', 'cloud', 'finops', 'simulator'] },
    { id: 'sim-spark-engine', title: 'Spark Engine & Execution Simulator', href: '/spark-engine', description: 'Visual runtime simulator for Catalyst optimizer, Tungsten off-heap memory, and AQE execution.', tags: ['spark', 'engine', 'simulator', 'catalyst', 'tungsten', 'aqe', 'photon'] },
  ];
  simulators.forEach((item) => addDoc({
    ...item, type: 'simulator', category: 'Simulators', page: item.id === 'sim-spark-engine' ? 'Spark Engine' : 'Modern Stack',
    badge: item.id === 'sim-spark-engine' ? 'Engine' : 'Interactive Tool', body: item.description, iconType: 'calculator',
  }));

  (dataPathsJson as any[]).forEach((item) => addDoc({
    id: `path-${item.id}`, type: 'path', title: `${item.title} (${item.weeks} Weeks)`,
    category: 'Learning Paths', page: 'Learning Paths', href: `/learning-paths?id=${item.id}`,
    domain: 'Learning Paths', badge: `${item.weeks}w`, tags: item.skills || [],
    body: item.description || '', iconType: 'compass',
  }));

  (companyProfilesJson as any[]).forEach((item) => addDoc({
    id: `company-${item.id}`, type: 'company', title: `${item.name} — GCC Tech Profile`,
    category: 'Companies', page: 'Company Research', href: `/company-research?id=${encodeURIComponent(item.id)}`,
    domain: item.tier || 'Enterprise GCC', badge: item.tier || 'GCC',
    tags: [...(item.stack || []), ...(item.interviewFocus || []), item.location || ''].filter(Boolean),
    body: `${item.keyChallenges || ''} ${item.location || ''}`, iconType: 'building',
  }));

  syncResearchTrackCache(conceptItems, qaItems, scenarioItems);

  const conceptsByCategory: Record<string, number> = {};
  conceptItems.forEach((item) => {
    const category = String(item.category || 'General');
    conceptsByCategory[category] = (conceptsByCategory[category] || 0) + 1;
  });
  const incidentRunbooksCount = (dataCheatsheetJson as any[]).length;
  const databricksCheatCardsCount = dbxCards.length;
  const databricks100Count = (databricks100Json as any[]).length;
  const pythonDrillsCount = (dataPythonJson as any[]).length;
  const modernPythonRunbooksCount = (modernStackJson as any[]).filter((q: any) => Boolean(q.py_code)).length;
  const contentCounts = {
    searchDocuments: searchDocs.length,
    validatedAssets: qaItems.length + scenarioItems.length + conceptItems.length,
    qa: qaItems.length,
    scenarios: scenarioItems.length,
    concepts: conceptItems.length,
    conceptsByCategory,
    codeDrills: codeGroups.reduce((total, group) => total + group.items.length, 0),
    pysparkDrills: (dataPysparkJson as any[]).length,
    sparkSqlDrills: (dataSparksqlJson as any[]).length,
    mssqlDrills: (dataMssqlJson as any[]).length,
    pythonDrills: pythonDrillsCount,
    combinedPythonRunbooks: pythonDrillsCount + modernPythonRunbooksCount,
    learningPaths: (dataPathsJson as any[]).length,
    guidedTracks: GUIDED_TOPICS.length,
    companyProfiles: (companyProfilesJson as any[]).length,
    whiteboards: architectureDiagrams.length,
    modernBlueprints: (modernBlueprintsJson as any[]).length,
    modernConcepts: (modernConceptsJson as any[]).length,
    finopsPlaybooks: (modernCostPlaybooksJson as any[]).length,
    polyglotMatrix: (modernCodeMatrixJson as any[]).length,
    incidentRunbooks: incidentRunbooksCount,
    databricksCheatCards: databricksCheatCardsCount,
    cheatSheetsTotal: incidentRunbooksCount + databricksCheatCardsCount,
    databricks100: databricks100Count,
    databricksOps: databricks100Count + databricksCheatCardsCount,
    deepDiveDomains: PRODUCTION_DEEP_DIVES.length,
    deepDiveTopics: PRODUCTION_DEEP_DIVES.reduce((sum, domain) => sum + domain.topics.length, 0),
    sdlcPhases: SDLC_PHASES.length,
    sdlcControls: SDLC_PHASES.reduce((sum, phase) => sum + phase.topics.length, 0),
    sdlcGates: SDLC_LIFECYCLE_GATES.length,
  };
  fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'content-counts.json'), JSON.stringify(contentCounts, null, 2));
  console.log(`✓ Generated exact content counts (${contentCounts.searchDocuments} searchable items)`);

  miniSearch.addAll(searchDocs);
  const searchJson = JSON.stringify(miniSearch.toJSON());
  const searchHash = hashContent(searchJson);
  const searchKey = `index/search-index.${searchHash}.json`;

  ensureDir(path.join(R2_OUT_DIR, 'index'));
  fs.writeFileSync(path.join(R2_OUT_DIR, searchKey), searchJson);

  // Write lightweight pre-compiled catalog for edge search engine
  const catalogPath = path.join(DATA_JSON_DIR, 'search_catalog.json');
  const categories = Array.from(new Set(searchDocs.map((d) => d.category)));
  const pages = Array.from(new Set(searchDocs.map((d) => d.page)));
  const icons = Array.from(new Set(searchDocs.map((d) => d.iconType || 'file')));

  const docs = searchDocs.map((d) => {
    const rawSnippet = String(d.snippet || d.summary || d.body || '').replace(/\s+/g, ' ').trim();
    const snippet = rawSnippet.slice(0, 90);
    const kwSet = new Set(
      `${d.category || ''} ${d.domain || ''} ${Array.isArray(d.tags) ? d.tags.join(' ') : d.tags || ''}`
        .toLowerCase()
        .split(/[\s,+/_\-:]+/)
        .filter((w) => w.length > 2)
    );
    const keywords = Array.from(kwSet).slice(0, 15).join(' ');

    return [
      d.id,
      d.title,
      d.title.toLowerCase(),
      categories.indexOf(d.category),
      pages.indexOf(d.page),
      icons.indexOf(d.iconType || 'file'),
      d.href,
      d.badge || d.difficulty || 'Core',
      snippet,
      keywords,
      d.type === 'topic' ? 1.3 : d.type === 'concept' ? 1.8 : d.type === 'scenario' ? 1.5 : 1.4,
    ];
  });

  const catalogPayload = { categories, pages, icons, docs };
  fs.writeFileSync(catalogPath, JSON.stringify(catalogPayload));
  console.log(`✓ Generated lightweight search catalog (${docs.length} items, ${(Buffer.byteLength(JSON.stringify(catalogPayload)) / 1024 / 1024).toFixed(2)} MB) at ${catalogPath}`);

  const finalManifest = { ...manifest, searchIndexKey: searchKey };
  fs.writeFileSync(path.join(R2_OUT_DIR, 'manifest.json'), JSON.stringify(finalManifest, null, 2));

  // Clean stale visual atlas directories from R2 output before copying allowed HTML/JSON artifacts
  for (const stale of [
    path.join(R2_OUT_DIR, 'blueprints'),
    path.join(R2_OUT_DIR, 'cheat-sheets', 'images'),
  ]) {
    if (fs.existsSync(stale)) fs.rmSync(stale, { recursive: true, force: true });
  }

  copyStaticDirectory('cheat-sheets', 'cheat-sheets');
  copyStaticDirectory('cheatsheets', 'cheat-sheets');

  // Mirror artifacts to public/_artifacts so OpenNext bundles them into Cloudflare Static Assets (env.ASSETS)
  const publicArtifactsDir = path.join(process.cwd(), 'public', '_artifacts');
  try {
    for (const stale of [
      path.join(publicArtifactsDir, 'blueprints'),
      path.join(publicArtifactsDir, 'cheat-sheets', 'images'),
    ]) {
      if (fs.existsSync(stale)) fs.rmSync(stale, { recursive: true, force: true });
    }
    ensureDir(publicArtifactsDir);
    fs.cpSync(R2_OUT_DIR, publicArtifactsDir, { recursive: true, filter: isWebAllowedArtifact });
    console.log(`✓ Seeded static asset cache at ${publicArtifactsDir}`);
  } catch (err) {
    console.warn('Note: Could not mirror to public/_artifacts:', err);
  }

  console.log(`✓ Sharding complete! Manifest and ${searchDocs.length} search documents written to .build-artifacts/r2`);
}

run();
