import { cache } from "react";
import { serverlessDb } from "@/lib/db";
import {
  Concept,
  ArchitectureQuestion,
  LearningPath,
  CheatCode,
  UnifiedQuestion,
  Difficulty,
  DataOpsDataset,
  DatabricksSuiteData,
  Databricks100Concept,
  CodeSheetItem,
  AzureSqlDataset,
} from "@/types/data";

/**
 * Server-Side Data Access Layer (DAL)
 *
 * Interfaces with the Serverless Database Engine (Supabase / MongoDB Atlas / In-Memory Fallback).
 * Wraps dataset queries in React cache() to guarantee request-level deduplication,
 * sub-50ms execution, and strict decoupling of multi-megabyte JSONs from client JS bundles.
 */

// --- 1. CONCEPTS ---
export const getConceptsDAL = cache(async (): Promise<Concept[]> => {
  return await serverlessDb.getConcepts();
});

export const getConceptByIdDAL = cache(async (id: string): Promise<Concept | undefined> => {
  const concepts = await serverlessDb.getConcepts();
  return concepts.find((c: Concept) => c.id === id);
});

export const getConceptsCategoriesDAL = cache(async (): Promise<string[]> => {
  const concepts = await serverlessDb.getConcepts();
  const categories = Array.from(new Set(concepts.map((c: Concept) => c.category))).sort();
  return categories as string[];
});

// --- 2. QUESTIONS (Q&A PREP) ---
export const getUnifiedQuestionsDAL = cache(async (): Promise<UnifiedQuestion[]> => {
  return await serverlessDb.getUnifiedQuestions();
});

export interface QuestionQueryParams {
  query?: string;
  difficulty?: Difficulty | "ALL";
  domain?: string;
  page?: number;
  limit?: number;
}

export const queryQuestionsDAL = cache(async (params: QuestionQueryParams = {}) => {
  const { query = "", difficulty = "ALL", domain = "ALL", page = 1, limit = 25 } = params;
  // Use the complete sharded collection when no external DB is configured (MDE-19)
  let all: UnifiedQuestion[];
  if (serverlessDb.getProviderName() === "in-memory") {
    const { getAllQuestions } = await import("@/lib/content-resolver");
    const full = await getAllQuestions();
    all = full.length > 0 ? full : await serverlessDb.getUnifiedQuestions();
  } else {
    all = await serverlessDb.getUnifiedQuestions();
  }

  const qLower = query.toLowerCase().trim();
  const targetDiffUpper = difficulty.toUpperCase();
  const filtered = all.filter((item: UnifiedQuestion) => {
    if (difficulty !== "ALL" && String(item.difficulty || "").toUpperCase() !== targetDiffUpper) {
      return false;
    }
    if (domain !== "ALL") {
      const cat = (item.category || "").toUpperCase();
      const niche = (item.niche || "").toUpperCase();
      const dom = (item.domain || "").toUpperCase();
      const target = domain.toUpperCase();
      if (!cat.includes(target) && !niche.includes(target) && !dom.includes(target)) {
        return false;
      }
    }
    if (qLower) {
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.answer.toLowerCase().includes(qLower) ||
        (item.category && item.category.toLowerCase().includes(qLower)) ||
        (item.niche && item.niche.toLowerCase().includes(qLower))
      );
    }
    return true;
  });

  const startIndex = (page - 1) * limit;
  const paginated = filtered.slice(startIndex, startIndex + limit);

  return {
    total: filtered.length,
    page,
    limit,
    totalPages: Math.ceil(filtered.length / limit),
    items: paginated,
  };
});

// --- 3. ARCHITECTURE QUESTIONS ---
export const getArchitectureDataDAL = cache(async (): Promise<ArchitectureQuestion[]> => {
  return await serverlessDb.getArchitectureData();
});

// --- 4. CODE PRACTICE ---
export const getCodePracticeDataDAL = cache(async () => {
  return await serverlessDb.getCodePractice();
});

export const getPythonCodePracticeDAL = cache(async (): Promise<CodeSheetItem[]> => {
  return await serverlessDb.getPythonCodePractice();
});

export const getPysparkCodePracticeDAL = cache(async (): Promise<CodeSheetItem[]> => {
  return await serverlessDb.getPysparkCodePractice();
});

// --- 5. LEARNING PATHS & CHEATSHEETS ---
export const getLearningPathsDAL = cache(async (): Promise<LearningPath[]> => {
  return await serverlessDb.getLearningPaths();
});

export const getCheatsheetDataDAL = cache(async (): Promise<CheatCode[]> => {
  return await serverlessDb.getCheatsheetData();
});

export const getDatabricksCheatsheetDataDAL = cache(async (): Promise<DatabricksSuiteData> => {
  return await serverlessDb.getDatabricksCheatsheetData();
});

export const getDatabricks100DataDAL = cache(async (): Promise<Databricks100Concept[]> => {
  return await serverlessDb.getDatabricks100Data();
});

export const getDatabricksCodingHubDAL = cache(async () => {
  const [suite, operations] = await Promise.all([
    serverlessDb.getDatabricksCheatsheetData(),
    serverlessDb.getDatabricks100Data(),
  ]);
  return { suite, operations };
});

// --- 6. MODERN STACK & BLUEPRINTS ---
export const getModernStackDAL = cache(async () => {
  return await serverlessDb.getModernStack();
});

export const getArchitectureModernDataDAL = cache(async () => {
  return await serverlessDb.getArchitectureModernData();
});

// --- 7. COMPANY PROFILES ---
export const getCompanyProfilesDAL = cache(async () => {
  return await serverlessDb.getCompanyProfiles();
});

// --- 8. DATAOPS, CONNECTIVITY & CI/CD LIFECYCLE ---
export const getDataOpsDataDAL = cache(async (): Promise<DataOpsDataset> => {
  return await serverlessDb.getDataOpsData();
});

// --- 9. AZURE SQL & DATABASE ARCHITECTURE 200 ---
export const getAzureSql200DAL = cache(async (): Promise<AzureSqlDataset> => {
  const mod = await import("@/data/json/azure_sql_200.json");
  return (mod.default ?? mod) as AzureSqlDataset;
});

// --- 10. DATA ENGINEERING & PLATFORM ARCHITECTURE 1200 ---
export const getCurriculum1200DAL = cache(
  async (): Promise<import("@/types/data").Curriculum1200Dataset> => {
    const mod = await import("@/data/json/data_engineering_1200.json");
    return (mod.default ?? mod) as import("@/types/data").Curriculum1200Dataset;
  }
);
