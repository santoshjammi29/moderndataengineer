import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { AiRagClient, type AiConcept } from "./ai-rag-client";

const AI_PATTERN =
  /\b(rag|llm|genai|generative ai|agentic|embedding|vector search|vector index|vector database|mosaic ai|pgvector|hallucination|mcp|ai agent|copilot|openai|gemini|hitl|human-in-the-loop|prompt engineering|ai governance|langgraph|langchain|deep agent|vectorless|hybrid search|rerank|langsmith|llm gateway|guardrail|mlops|mlflow|dvc|model drift|data drift|qdrant|chroma)\b/i;

export default function AiRagPage() {
  const allConcepts = dataConceptsJson as unknown as AiConcept[];
  const items = allConcepts.filter((c) => {
    const text = [
      c.term,
      c.category,
      c.definition,
      c.explanation,
      ...(Array.isArray(c.keyPoints) ? c.keyPoints : []),
    ]
      .filter(Boolean)
      .join(" ");
    return AI_PATTERN.test(text);
  });

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
            <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
            <span>Loading AI, GenAI &amp; Agentic RAG Hub...</span>
          </div>
        </div>
      }
    >
      <AiRagClient items={items} />
    </Suspense>
  );
}
