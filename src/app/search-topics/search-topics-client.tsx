"use client";

import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  X,
  ChevronDown,
  ChevronUp,
  Layers,
  MessageSquare,
  BookOpen,
  Code2,
  FileCode2,
  Sparkles,
  Route,
  Building2,
  ExternalLink,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  Filter,
  ArrowRight,
  Cpu,
  Zap,
  SlidersHorizontal,
  ChevronRight,
  Maximize2,
  Minimize2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { SearchResultItem, TopicIdentification, NavigationalJump } from "@/lib/search-types";
import type { SearchResponse } from "@/lib/search-engine";
import type { ResolvedKnowledgeItem } from "@/lib/content-resolver";
import { EvidenceSources } from "@/components/ui/evidence-sources";
import { AnswerRenderer } from "@/components/ui/answer-renderer";
import { CodeBlock } from "@/components/ui/code-block";

const CATEGORY_TABS = [
  { id: "All", label: "All Categories", icon: Layers },
  { id: "Q&A Prep", label: "Q&A Prep", icon: MessageSquare, color: "text-amber-400" },
  { id: "Architecture", label: "Architecture", icon: Cpu, color: "text-purple-400" },
  { id: "Concepts", label: "Concepts", icon: BookOpen, color: "text-emerald-400" },
  { id: "Code Practice", label: "Code Practice", icon: Code2, color: "text-cyan-400" },
  { id: "Cheat Sheets", label: "Cheat Sheets", icon: FileCode2, color: "text-blue-400" },
  { id: "Blueprints", label: "Blueprints", icon: Sparkles, color: "text-teal-400" },
  { id: "Guided Track", label: "Guided Tracks", icon: Route, color: "text-indigo-400" },
  { id: "Companies", label: "Companies", icon: Building2, color: "text-rose-400" },
];

const SUGGESTED_QUERIES = [
  "How do you handle data skew in Spark?",
  "Adaptive Query Execution (AQE)",
  "Delta Lake ACID & Time Travel",
  "Fabric OneLake vs Synapse DW",
  "Direct Lake VertiPaq Compression",
  "Kafka CDC with Debezium",
  "Kimball Star Schema vs Data Vault 2.0",
  "Liquid Clustering vs Z-Order",
  "Broadcast Hash Join vs Sort Merge Join",
  "Unity Catalog 3-Level Namespace",
  "Apache Airflow Dynamic DAGs",
  "dbt Incremental Models & Snapshots",
];

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  "Q&A Prep": { bg: "bg-amber-500/10 e-ink:!bg-[#eeebe3]", text: "text-amber-800 dark:text-amber-400 e-ink:!text-[#111111]", border: "border-amber-500/20 e-ink:!border-[#111111]" },
  "Architecture": { bg: "bg-purple-500/10 e-ink:!bg-[#eeebe3]", text: "text-purple-700 dark:text-purple-400 e-ink:!text-[#111111]", border: "border-purple-500/20 e-ink:!border-[#111111]" },
  "Concepts": { bg: "bg-emerald-500/10 e-ink:!bg-[#eeebe3]", text: "text-emerald-700 dark:text-emerald-400 e-ink:!text-[#111111]", border: "border-emerald-500/20 e-ink:!border-[#111111]" },
  "Code Practice": { bg: "bg-cyan-500/10 e-ink:!bg-[#eeebe3]", text: "text-cyan-800 dark:text-cyan-400 e-ink:!text-[#111111]", border: "border-cyan-500/20 e-ink:!border-[#111111]" },
  "Cheat Sheets": { bg: "bg-blue-500/10 e-ink:!bg-[#eeebe3]", text: "text-blue-700 dark:text-blue-400 e-ink:!text-[#111111]", border: "border-blue-500/20 e-ink:!border-[#111111]" },
  "Blueprints": { bg: "bg-teal-500/10 e-ink:!bg-[#eeebe3]", text: "text-teal-700 dark:text-teal-400 e-ink:!text-[#111111]", border: "border-teal-500/20 e-ink:!border-[#111111]" },
  "Guided Track": { bg: "bg-indigo-500/10 e-ink:!bg-[#eeebe3]", text: "text-indigo-700 dark:text-indigo-400 e-ink:!text-[#111111]", border: "border-indigo-500/20 e-ink:!border-[#111111]" },
  "Companies": { bg: "bg-rose-500/10 e-ink:!bg-[#eeebe3]", text: "text-rose-700 dark:text-rose-400 e-ink:!text-[#111111]", border: "border-rose-500/20 e-ink:!border-[#111111]" },
};

function getCategoryIcon(cat: string) {
  switch (cat) {
    case "Q&A Prep": return MessageSquare;
    case "Architecture": return Cpu;
    case "Concepts": return BookOpen;
    case "Code Practice": return Code2;
    case "Cheat Sheets": return FileCode2;
    case "Blueprints": return Sparkles;
    case "Guided Track": return Route;
    case "Companies": return Building2;
    default: return Layers;
  }
}

export function SearchTopicsClient() {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get("category") || "All");
  const [sortBy, setSortBy] = useState<"relevance" | "category" | "title">("relevance");

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [_pageCounts, setPageCounts] = useState<Record<string, number>>({});
  const [identifiedTopics, setIdentifiedTopics] = useState<TopicIdentification[]>([]);
  const [navigationalJump, setNavigationalJump] = useState<NavigationalJump | null>(null);

  // Expanded items state: Set of catalog IDs
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  // Cached full details for expanded items
  const [detailsCache, setDetailsCache] = useState<Record<string, ResolvedKnowledgeItem>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<string, boolean>>({});

  // Bookmarks
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  // Copied state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pagination / progressive batch rendering
  const [visibleCount, setVisibleCount] = useState(30);

  const inputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const searchSeqRef = useRef(0);
  const inFlightDetailsRef = useRef<Set<string>>(new Set());
  const failedDetailsRef = useRef<Set<string>>(new Set());
  const detailsCacheRef = useRef<Record<string, ResolvedKnowledgeItem>>({});
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    detailsCacheRef.current = detailsCache;
  }, [detailsCache]);

  // Load saved bookmarks from unified store (MDE-24)
  useEffect(() => {
    import("@/lib/bookmarks")
      .then(({ loadUnifiedBookmarks }) => setBookmarkedIds(new Set(loadUnifiedBookmarks())))
      .catch(() => {});
  }, []);

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    import("@/lib/bookmarks").then(({ toggleUnifiedBookmark }) => {
      const { bookmarks, added } = toggleUnifiedBookmark(id);
      setBookmarkedIds(new Set(bookmarks));
      if (added) toast.success("Saved to your local bookmarks");
      else toast.info("Removed from saved items");
    });
  };

  const handleCopy = async (id: string, text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Clipboard access denied. Copy the text manually.");
    }
  };

  // Keyboard shortcut: '/' focuses search, 'Esc' clears
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "Escape" && document.activeElement === inputRef.current) {
        setQuery("");
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Execute search via API with AbortController + sequence guard to prevent stale overwrites (MDE-13)
  const executeSearch = useCallback(
    async (q: string, category: string) => {
      const trimmed = q.trim();
      searchAbortRef.current?.abort();
      const seq = ++searchSeqRef.current;

      if (!trimmed) {
        setResults([]);
        setTotalCount(0);
        setIdentifiedTopics([]);
        setPageCounts({});
        setNavigationalJump(null);
        setSearchError(null);
        setLoading(false);
        return;
      }

      const controller = new AbortController();
      searchAbortRef.current = controller;
      setLoading(true);
      setSearchError(null);

      try {
        const catParam = category !== "All" ? `&category=${encodeURIComponent(category)}` : "";
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}${catParam}&limit=100`,
          { signal: controller.signal }
        );
        if (seq !== searchSeqRef.current) return;
        if (!res.ok) {
          setResults([]);
          setTotalCount(0);
          setSearchError(`Search request failed (HTTP ${res.status}). Please retry.`);
          return;
        }
        const data: SearchResponse = await res.json();
        if (seq !== searchSeqRef.current) return;
        setResults(data.items || []);
        setTotalCount(data.total || 0);
        setPageCounts(data.pageCounts || {});
        setIdentifiedTopics(data.identifiedTopics || []);
        setNavigationalJump(data.navigationalJump || null);
        setVisibleCount(30);
      } catch (err: any) {
        if (err?.name === "AbortError" || seq !== searchSeqRef.current) return;
        console.error("Search failed:", err);
        setResults([]);
        setTotalCount(0);
        setSearchError("Search could not complete. Check your connection and try again.");
      } finally {
        if (seq === searchSeqRef.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  // Sync from Next.js client-side navigation searchParams changes
  useEffect(() => {
    const params = new URLSearchParams(searchKey);
    const qParam = params.get("q") || "";
    const catParam = params.get("category") || "All";
    const cardIdParam = params.get("id") || "";

    setQuery((prev) => (prev !== qParam ? qParam : prev));
    setSelectedCategory((prev) => (prev !== catParam ? catParam : prev));
    if (cardIdParam) {
      setExpandedIds((prev) => (prev.has(cardIdParam) ? prev : new Set([cardIdParam])));
    }
  }, [searchKey]);

  // Debounced search trigger & URL sync
  useEffect(() => {
    const timer = setTimeout(() => {
      executeSearch(query, selectedCategory);

      // Sync URL params without wiping unrelated params (e.g., ?id=)
      const params = new URLSearchParams(window.location.search);
      if (query.trim()) {
        params.set("q", query.trim());
      } else {
        params.delete("q");
      }
      if (selectedCategory && selectedCategory !== "All") {
        params.set("category", selectedCategory);
      } else {
        params.delete("category");
      }
      const nextUrl = params.toString() ? `/search-topics?${params.toString()}` : "/search-topics";
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.replaceState(null, "", nextUrl);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, selectedCategory, executeSearch]);

  // Fetch full details when an item is expanded — stable callback, no retry loop on failure (MDE-17)
  const fetchItemDetails = useCallback(
    async (catalogId: string, category?: string, forceRetry = false) => {
      if (detailsCacheRef.current[catalogId] || inFlightDetailsRef.current.has(catalogId)) return;
      if (!forceRetry && failedDetailsRef.current.has(catalogId)) return;

      inFlightDetailsRef.current.add(catalogId);
      setLoadingDetails((prev) => ({ ...prev, [catalogId]: true }));
      try {
        const catQuery = category ? `&category=${encodeURIComponent(category)}` : "";
        const res = await fetch(`/api/search/item?id=${encodeURIComponent(catalogId)}${catQuery}`);
        if (res.ok) {
          const item: ResolvedKnowledgeItem = await res.json();
          failedDetailsRef.current.delete(catalogId);
          setDetailsCache((prev) => ({ ...prev, [catalogId]: item }));
        } else {
          failedDetailsRef.current.add(catalogId);
        }
      } catch (err) {
        failedDetailsRef.current.add(catalogId);
        console.warn("Failed to fetch details for item:", catalogId, err);
      } finally {
        inFlightDetailsRef.current.delete(catalogId);
        setLoadingDetails((prev) => ({ ...prev, [catalogId]: false }));
      }
    },
    []
  );

  // Toggle single item accordion expansion
  const toggleExpand = (catalogId: string, category?: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(catalogId)) {
        next.delete(catalogId);
      } else {
        next.add(catalogId);
        fetchItemDetails(catalogId, category, true);
      }
      return next;
    });
  };

  // Expand / Collapse all visible items — chunked in groups of 50 so >50 items succeed (MDE-14)
  const toggleExpandAll = async () => {
    const visibleItems = sortedResults.slice(0, visibleCount);
    const allExpanded = visibleItems.every((item) => expandedIds.has(item.id));

    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      const newSet = new Set(expandedIds);
      const idsToFetch: string[] = [];
      visibleItems.forEach((item) => {
        newSet.add(item.id);
        if (!detailsCacheRef.current[item.id]) idsToFetch.push(item.id);
      });
      setExpandedIds(newSet);

      if (idsToFetch.length > 0) {
        const CHUNK_SIZE = 50;
        const merged: Record<string, ResolvedKnowledgeItem> = {};
        for (let i = 0; i < idsToFetch.length; i += CHUNK_SIZE) {
          const chunk = idsToFetch.slice(i, i + CHUNK_SIZE);
          try {
            const res = await fetch("/api/search/item", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ids: chunk }),
            });
            if (res.ok) {
              const data = await res.json();
              if (data.items) {
                Object.assign(merged, data.items);
              }
            }
          } catch (err) {
            console.warn("Batch fetch error:", err);
          }
        }
        if (Object.keys(merged).length > 0) {
          setDetailsCache((prev) => ({ ...prev, ...merged }));
        }
      }
    }
  };

  // Auto-fetch if card id is provided in URL
  const urlCardId = searchParams.get("id");
  useEffect(() => {
    if (urlCardId) {
      fetchItemDetails(urlCardId);
    }
  }, [urlCardId, fetchItemDetails]);

  // Infinite scroll intersection observer
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 30, results.length));
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [results.length]);

  // Filter and sort results
  const sortedResults = useMemo(() => {
    const list = [...results];
    if (sortBy === "category") {
      list.sort((a, b) => a.category.localeCompare(b.category));
    } else if (sortBy === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [results, sortBy]);

  const visibleResults = sortedResults.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      {/* 1. Mineral Hero Banner */}
      <header className="mineral-surface rounded-2xl p-5 sm:p-6 flex flex-col gap-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 e-ink:bg-transparent e-ink:border-[#111111] e-ink:text-[#111111] text-[11px] font-semibold text-blue-600 dark:text-blue-400 w-fit">
          <Sparkles size={12} />
          <span>Instant Knowledge Base Search &amp; Inline Reader</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
              Search Topics
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1 max-w-2xl [overflow-wrap:anywhere]">
              Ask any question, keyword, or sentence across {formatContentCount(CONTENT_COUNTS.searchDocuments)} catalog items. Expand and read architectural answers, trade-offs, and code inline.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="mineral-well text-[11px] font-medium text-[var(--muted-foreground)] px-3 py-1.5 rounded-xl whitespace-nowrap">
              {formatContentCount(CONTENT_COUNTS.searchDocuments)} Catalog Items
            </span>
          </div>
        </div>
      </header>

      {/* 2. Unified Search Input Box */}
      <div className="mineral-well rounded-xl p-3.5 sm:p-4 shadow-sm space-y-3">
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-blue-500 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Ask a question or search topics (e.g. 'How do you handle data skew in Spark?', 'Liquid clustering', 'AQE')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-24 py-2.5 text-xs sm:text-sm bg-[var(--surface-1)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
          <div className="absolute right-3 flex items-center gap-1.5">
            {query && (
              <button
                onClick={() => setQuery("")}
                className="p-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] rounded transition-colors cursor-pointer"
                title="Clear query (Esc)"
              >
                <X size={14} />
              </button>
            )}
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[11px] bg-[var(--surface-3)] text-[var(--muted-foreground)] rounded border border-[var(--border)] font-mono">
              /
            </kbd>
          </div>
        </div>

        {/* Suggested Quick Search Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pb-1 text-xs">
          <span className="text-[11px] font-semibold text-[var(--muted-foreground)] whitespace-nowrap flex items-center gap-1">
            <Zap size={11} className="text-amber-500" /> Suggestions:
          </span>
          {SUGGESTED_QUERIES.map((sq) => (
            <button
              key={sq}
              onClick={() => setQuery(sq)}
              className={cn(
                "px-2.5 py-1 text-[11px] rounded-md font-medium whitespace-nowrap transition-colors border cursor-pointer",
                query === sq
                  ? "bg-blue-700 text-white border-blue-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                  : "bg-[var(--surface-1)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
              )}
            >
              {sq}
            </button>
          ))}
        </div>

        {/* Category Filter Pills Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border)]">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md font-medium whitespace-nowrap shrink-0 transition-all border cursor-pointer",
                  isSelected
                    ? "bg-blue-700 text-white border-blue-700 shadow-sm e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                    : "bg-[var(--surface-1)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                )}
              >
                <Icon size={12} className={isSelected ? "text-white" : cn(tab.color, "e-ink:text-[#111111]")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Topic Intelligence Banner (If topic recognized) */}
      {identifiedTopics.length > 0 && query.trim().length > 0 && (
        <div className="mineral-surface rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xl">{identifiedTopics[0].icon}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 e-ink:text-[#111111]">
                  {identifiedTopics[0].domain} · Primary Topic
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                {identifiedTopics[0].label}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed max-w-3xl [overflow-wrap:anywhere]">
                {identifiedTopics[0].executiveSummary || identifiedTopics[0].description}
              </p>
            </div>
            <Link prefetch={false}
              href={identifiedTopics[0].href}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-700 hover:bg-indigo-800 e-ink:bg-[#111111] e-ink:text-white text-white whitespace-nowrap shrink-0 transition-all shadow-sm w-fit"
            >
              <span>Explore Guided Track</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}

      {/* 4. Navigational Jump Banner (If strong tool/route intent detected) */}
      {navigationalJump && query.trim().length > 0 && (
        <div className="mineral-well rounded-xl border border-blue-500/30 bg-blue-500/5 e-ink:bg-[#eeebe3] e-ink:border-[#111111] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border e-ink:border-[#111111] shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--foreground)]">
                Direct Jump: {navigationalJump.title}
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                {navigationalJump.description}
              </div>
            </div>
          </div>
          <Link prefetch={false}
            href={navigationalJump.href}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white whitespace-nowrap shrink-0 transition-colors"
          >
            Open {navigationalJump.page}
          </Link>
        </div>
      )}

      {/* Search Error Alert (MDE-13) */}
      {searchError && (
        <div role="alert" className="mineral-well p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] text-xs text-amber-800 dark:text-amber-200 e-ink:!text-[#111111] flex items-center justify-between gap-3">
          <span>{searchError}</span>
          <button
            type="button"
            onClick={() => executeSearch(query, selectedCategory)}
            className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 e-ink:bg-[#111111] e-ink:text-white text-white font-semibold shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 5. Results Status & Action Bar */}
      {query.trim().length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 py-1 text-xs text-[var(--muted-foreground)] border-b border-[var(--border)] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--foreground)]">
              {loading ? "Searching..." : `Found ${totalCount.toLocaleString()} matching items`}
            </span>
            {totalCount > 0 && (
              <span className="text-[11px] text-[var(--muted-foreground)]">
                (Showing top {Math.min(visibleCount, totalCount)})
              </span>
            )}
          </div>

          {totalCount > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={toggleExpandAll}
                className="flex items-center gap-1 text-[11px] font-medium text-blue-500 hover:text-blue-400 transition-colors"
              >
                {visibleResults.every((item) => expandedIds.has(item.id)) ? (
                  <>
                    <Minimize2 size={12} />
                    <span>Collapse All</span>
                  </>
                ) : (
                  <>
                    <Maximize2 size={12} />
                    <span>Expand All</span>
                  </>
                )}
              </button>

              <div className="h-3 w-px bg-[var(--border)]" />

              <div className="flex items-center gap-1.5">
                <SlidersHorizontal size={12} />
                <span>Sort:</span>
                <select
                  aria-label="Sort search results"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-[var(--surface-1)] border border-[var(--border)] rounded px-1.5 py-0.5 text-[11px] text-[var(--foreground)] focus:outline-none"
                >
                  <option value="relevance">Relevance</option>
                  <option value="category">Category</option>
                  <option value="title">Title A-Z</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. Results List or Empty State */}
      {query.trim().length === 0 ? (
        <div className="mineral-card rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 e-ink:bg-[#eeebe3] e-ink:text-[#111111] flex items-center justify-center mx-auto">
            <Search size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
              Ready to Explore the Knowledge Base
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] max-w-md mx-auto">
              Type any single word, multi-word term, or complete question above to see matching topics with full answers and explanations you can read directly on this page.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
            {CATEGORY_TABS.filter((t) => t.id !== "All").map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSelectedCategory(tab.id);
                    setQuery(tab.id);
                  }}
                  className="mineral-well flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md hover:bg-[var(--surface-3)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                >
                  <Icon size={12} className={cn(tab.color, "e-ink:text-[#111111]")} />
                  <span>Browse {tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="mineral-card rounded-xl p-4 space-y-2 animate-pulse"
            >
              <div className="flex items-center gap-2">
                <div className="h-5 w-20 bg-[var(--surface-2)] rounded" />
                <div className="h-5 w-28 bg-[var(--surface-2)] rounded" />
              </div>
              <div className="h-5 w-3/4 bg-[var(--surface-2)] rounded" />
              <div className="h-4 w-1/2 bg-[var(--surface-2)] rounded" />
            </div>
          ))}
        </div>
      ) : visibleResults.length === 0 ? (
        <div className="mineral-card rounded-2xl p-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 e-ink:!bg-[#eeebe3] e-ink:!text-[#111111] flex items-center justify-center mx-auto">
            <Filter size={20} />
          </div>
          <h2 className="text-base font-bold text-[var(--foreground)]">No matching results found</h2>
          <p className="text-xs text-[var(--muted-foreground)] max-w-md mx-auto">
            We couldn&apos;t find items matching &ldquo;{query}&rdquo; in category &ldquo;{selectedCategory}&rdquo;. Try broader terms like &ldquo;Spark&rdquo;, &ldquo;Delta Lake&rdquo;, or &ldquo;Architecture&rdquo;.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="px-3.5 py-1.5 text-xs rounded-md bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white font-medium transition-colors cursor-pointer"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleResults.map((item) => {
            const isExpanded = expandedIds.has(item.id);
            const isBookmarked = bookmarkedIds.has(item.id);
            const isCopied = copiedId === item.id;
            const details = detailsCache[item.id];
            const isLoadingDetail = loadingDetails[item.id];

            const CategoryIcon = getCategoryIcon(item.category);
            const catStyle = CATEGORY_STYLES[item.category] || {
              bg: "bg-blue-500/10",
              text: "text-blue-600 dark:text-blue-400",
              border: "border-blue-500/20",
            };

            return (
              <div
                key={item.id}
                className={cn(
                  "mineral-card rounded-2xl transition-all duration-150 overflow-hidden",
                  isExpanded
                    ? "border-blue-500/40 shadow-md"
                    : "hover:border-[var(--border-hover)]"
                )}
              >
                {/* Card Header / Summary Row */}
                <div
                  onClick={(e) => toggleExpand(item.id, item.category, e)}
                  className="p-3.5 sm:p-4 cursor-pointer select-none space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      {/* Category Pill */}
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]",
                          catStyle.bg,
                          catStyle.text,
                          catStyle.border
                        )}
                      >
                        <CategoryIcon size={11} />
                        <span>{item.category}</span>
                      </span>

                      {/* Source Page Pill */}
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)]">
                        {item.page}
                      </span>

                      {/* Badge (Difficulty / Subdomain) */}
                      {item.badge && (
                        <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border-[#111111]">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => handleCopy(item.id, item.title, e)}
                        className="p-1.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)] rounded transition-colors cursor-pointer"
                        title="Copy title"
                      >
                        {isCopied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                      </button>

                      <button
                        onClick={(e) => toggleBookmark(item.id, e)}
                        className={cn(
                          "p-1.5 rounded transition-colors cursor-pointer",
                          isBookmarked
                            ? "text-amber-500"
                            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                        )}
                        title={isBookmarked ? "Saved" : "Save bookmark"}
                      >
                        {isBookmarked ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
                      </button>

                      <Link prefetch={false}
                        href={item.href}
                        className="p-1.5 text-[var(--muted-foreground)] hover:text-blue-500 rounded transition-colors"
                        title="Open in dedicated Hub page"
                        target="_blank"
                      >
                        <ExternalLink size={13} />
                      </Link>

                      <button
                        onClick={(e) => toggleExpand(item.id, item.category, e)}
                        className="p-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] rounded ml-1 transition-transform cursor-pointer"
                        title={isExpanded ? "Collapse" : "Expand"}
                      >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Title / Question */}
                  <h3 className="text-xs sm:text-sm font-bold text-[var(--foreground)] hover:text-blue-500 transition-colors leading-snug [overflow-wrap:anywhere]">
                    {item.title}
                  </h3>

                  {/* Snippet Preview (When Collapsed) */}
                  {!isExpanded && item.snippet && (
                    <p className="text-[11px] sm:text-xs text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                      {item.snippet}
                    </p>
                  )}

                  {/* Read inline prompt button */}
                  {!isExpanded && (
                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 e-ink:text-[#111111] hover:underline flex items-center gap-1">
                        <span>Click to read full content inline</span>
                        <ChevronRight size={11} />
                      </span>
                      {item.score > 0 && (
                        <span className="text-[11px] text-[var(--muted-foreground)] font-mono">
                          Relevance: {item.score}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Expanded Content Drawer */}
                {isExpanded && (
                  <div className="border-t border-[var(--border)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-4">
                    {isLoadingDetail ? (
                      <div className="py-6 text-center space-y-2">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent" />
                        <div className="text-xs text-[var(--muted-foreground)]">
                          Loading detailed architectural content...
                        </div>
                      </div>
                    ) : details ? (
                      <div className="space-y-4 text-xs sm:text-sm">
                        {/* 1. Q&A PREP CONTENT */}
                        {details.category === "Q&A Prep" && details.details && (
                          <div className="space-y-3">
                            {details.details.tags && details.details.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 text-[11px]">
                                {details.details.tags.map((tag, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 bg-[var(--surface-2)] text-[var(--muted-foreground)] rounded border border-[var(--border)] font-medium"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {details.details.answer && (
                              <div className="space-y-2">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                                  Verified Solution &amp; Answer
                                </div>
                                <div className="text-[var(--foreground)] leading-relaxed rounded-lg p-3 bg-[var(--card)] border border-[var(--border)]">
                                  <AnswerRenderer text={details.details.answer} />
                                </div>
                              </div>
                            )}

                            {details.details.rubricPoints && details.details.rubricPoints.length > 0 && (
                              <div className="rounded-lg p-3 bg-amber-500/5 border border-amber-500/20 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] space-y-1.5">
                                <div className="text-[11px] font-bold text-amber-800 dark:text-amber-400 e-ink:!text-[#111111] uppercase tracking-wider flex items-center gap-1">
                                  <CheckCircle2 size={12} />
                                  <span>Interview Scoring Rubric Points</span>
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--foreground)]">
                                  {details.details.rubricPoints.map((pt, i) => (
                                    <li key={i}>{pt}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {details.details.companyTargets && details.details.companyTargets.length > 0 && (
                              <div className="flex items-center gap-1.5 flex-wrap text-[11px] pt-1">
                                <span className="text-[var(--muted-foreground)] font-semibold flex items-center gap-1">
                                  <Building2 size={12} /> Asked by:
                                </span>
                                {details.details.companyTargets.map((c, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--foreground)] font-medium border border-[var(--border)]"
                                  >
                                    {c}
                                  </span>
                                ))}
                              </div>
                            )}

                            <EvidenceSources sources={details.details.sources} className="pt-2" />
                          </div>
                        )}

                        {/* 2. ARCHITECTURE SCENARIO CONTENT */}
                        {details.category === "Architecture" && details.details && (
                          <div className="space-y-3">
                            {details.details.problemStatement && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                                  Scenario &amp; Problem Statement
                                </div>
                                <p className="text-xs text-[var(--foreground)] bg-[var(--card)] p-3 rounded-lg border border-[var(--border)] leading-relaxed">
                                  {details.details.problemStatement}
                                </p>
                              </div>
                            )}

                            {details.details.constraints && details.details.constraints.length > 0 && (
                              <div className="rounded-lg p-3 bg-purple-500/5 border border-purple-500/20 space-y-1">
                                <div className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">
                                  Technical Constraints &amp; Scale Invariants
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--foreground)]">
                                  {details.details.constraints.map((c, i) => (
                                    <li key={i}>{c}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {details.details.architectureSolution && (
                              <div className="space-y-1.5">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                                  Architectural Blueprint &amp; Implementation
                                </div>
                                <div className="text-[var(--foreground)] bg-[var(--card)] p-3 rounded-lg border border-[var(--border)] leading-relaxed">
                                  <AnswerRenderer text={details.details.architectureSolution} />
                                </div>
                              </div>
                            )}

                            {details.details.tradeoffs && details.details.tradeoffs.length > 0 && (
                              <div className="rounded-lg p-3 bg-amber-500/5 border border-amber-500/20 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] space-y-1">
                                <div className="text-[11px] font-bold text-amber-800 dark:text-amber-400 e-ink:!text-[#111111] uppercase tracking-wider">
                                  Architectural Trade-offs &amp; Alternatives Evaluated
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--foreground)]">
                                  {details.details.tradeoffs.map((t, i) => (
                                    <li key={i}>{t}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <EvidenceSources sources={details.details.sources} className="pt-2" />
                          </div>
                        )}

                        {/* 3. CONCEPTS CONTENT */}
                        {details.category === "Concepts" && details.details && (
                          <div className="space-y-3">
                            {details.details.definition && (
                              <div className="rounded-lg p-3 bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                                <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                                  Formal Definition
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-[var(--foreground)] leading-relaxed">
                                  {details.details.definition}
                                </p>
                              </div>
                            )}

                            {details.details.explanation && (
                              <div className="space-y-1.5">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                                  Deep-Dive Internals &amp; Mechanisms
                                </div>
                                <div className="text-[var(--foreground)] bg-[var(--card)] p-3 rounded-lg border border-[var(--border)] leading-relaxed">
                                  <AnswerRenderer text={details.details.explanation} />
                                </div>
                              </div>
                            )}

                            {details.details.keyPoints && details.details.keyPoints.length > 0 && (
                              <div className="rounded-lg p-3 bg-[var(--card)] border border-[var(--border)] space-y-1">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--foreground)]">
                                  Architectural Invariants &amp; Rules
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--muted-foreground)]">
                                  {details.details.keyPoints.map((kp, i) => (
                                    <li key={i}>{kp}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <EvidenceSources sources={details.details.sources} className="pt-2" />
                          </div>
                        )}

                        {/* 4. CODE PRACTICE CONTENT */}
                        {details.category === "Code Practice" && details.details && (
                          <div className="space-y-3">
                            {details.details.description && (
                              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                                {details.details.description}
                              </p>
                            )}

                            {details.details.code && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                                  {details.details.language || "Code"} Solution
                                </div>
                                <div className="rounded-lg overflow-hidden border border-[var(--border)]">
                                  <CodeBlock
                                    code={details.details.code}
                                    language={(details.details.language || "python").toLowerCase()}
                                  />
                                </div>
                              </div>
                            )}

                            {details.details.use_case && (
                              <div className="rounded-lg p-3 bg-[var(--card)] border border-[var(--border)]">
                                <div className="text-[11px] font-bold text-[var(--foreground)] uppercase tracking-wider">
                                  Production Use Case
                                </div>
                                <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                                  {details.details.use_case}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 5. CHEAT SHEET CONTENT */}
                        {details.category === "Cheat Sheets" && details.details && (
                          <div className="space-y-3">
                            {details.details.problem && (
                              <div className="rounded-lg p-3 bg-[var(--card)] border border-[var(--border)]">
                                <div className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                                  Incident / Problem
                                </div>
                                <p className="text-xs text-[var(--foreground)] mt-0.5">
                                  {details.details.problem}
                                </p>
                              </div>
                            )}

                            {details.details.solution && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold text-[var(--foreground)] uppercase tracking-wider">
                                  Remediation Commands / Script
                                </div>
                                <div className="rounded-lg overflow-hidden border border-[var(--border)]">
                                  <CodeBlock
                                    code={details.details.solution}
                                    language="python"
                                  />
                                </div>
                              </div>
                            )}

                            {details.details.whyItMatters && (
                              <div className="rounded-lg p-3 bg-amber-500/10 border border-amber-500/20 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] text-xs">
                                <span className="font-bold text-amber-800 dark:text-amber-400 e-ink:!text-[#111111]">Why It Matters: </span>
                                <span className="text-[var(--foreground)]">{details.details.whyItMatters}</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 6. BLUEPRINT CONTENT */}
                        {details.category === "Blueprints" && details.details && (
                          <div className="space-y-3">
                            {details.details.subtitle && (
                              <p className="text-xs font-semibold text-teal-400">
                                {details.details.subtitle}
                              </p>
                            )}

                            {details.details.description && (
                              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                                {details.details.description}
                              </p>
                            )}

                            {details.details.keyPoints && details.details.keyPoints.length > 0 && (
                              <div className="rounded-lg p-3 bg-[var(--card)] border border-[var(--border)] space-y-1">
                                <div className="text-[11px] font-bold text-teal-400 uppercase tracking-wider">
                                  Core Architectural Pillars
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--foreground)]">
                                  {details.details.keyPoints.map((kp, i) => (
                                    <li key={i}>{kp}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {details.details.technicalMechanisms && details.details.technicalMechanisms.length > 0 && (
                              <div className="rounded-lg p-3 bg-[var(--card)] border border-[var(--border)] space-y-1">
                                <div className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                                  Under-the-Hood Technical Mechanisms
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--muted-foreground)]">
                                  {details.details.technicalMechanisms.map((mech: any, i: number) => (
                                    <li key={i}>{typeof mech === "string" ? mech : `${mech.title}: ${mech.detail}`}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {details.details.personaBreakdown && (
                              <div className="rounded-lg p-3 bg-[var(--card)] border border-[var(--border)] space-y-2">
                                <div className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">
                                  5-Role Perspective Analysis
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                  {Object.entries(details.details.personaBreakdown).map(([role, take]) => (
                                    <div key={role} className="p-2 rounded bg-[var(--surface-2)]">
                                      <span className="font-bold capitalize text-blue-400">{role}: </span>
                                      <span className="text-[var(--muted-foreground)]">{take}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 7. COMPANY PROFILE CONTENT */}
                        {details.category === "Companies" && details.details && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {details.details.location && (
                                <div className="p-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)]">
                                  <span className="text-[var(--muted-foreground)]">Location: </span>
                                  <span className="font-semibold text-[var(--foreground)]">{details.details.location}</span>
                                </div>
                              )}
                              {details.details.architectSalary && (
                                <div className="p-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)]">
                                  <span className="text-[var(--muted-foreground)]">Architect Band: </span>
                                  <span className="font-semibold text-green-400">{details.details.architectSalary}</span>
                                </div>
                              )}
                            </div>

                            {details.details.stack && details.details.stack.length > 0 && (
                              <div className="space-y-1">
                                <div className="text-[11px] font-bold text-[var(--foreground)] uppercase tracking-wider">
                                  Tech Stack
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {details.details.stack.map((s, i) => (
                                    <span key={i} className="px-2 py-0.5 rounded bg-[var(--surface-2)] text-[11px] text-[var(--foreground)] font-medium border border-[var(--border)]">
                                      {s}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {details.details.sampleQuestions && details.details.sampleQuestions.length > 0 && (
                              <div className="rounded-lg p-3 bg-rose-500/10 border border-rose-500/20 space-y-1">
                                <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                                  Real Interview Scenarios Asked
                                </div>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--foreground)]">
                                  {details.details.sampleQuestions.map((q, i) => (
                                    <li key={i}>{q}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 8. GUIDED TRACK CONTENT */}
                        {details.category === "Guided Track" && details.details && (
                          <div className="space-y-3">
                            {details.details.description && (
                              <p className="text-xs text-[var(--foreground)] leading-relaxed">
                                {details.details.description}
                              </p>
                            )}
                            {details.details.executiveSummary && (
                              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed italic border-l-2 border-indigo-500 pl-2.5 py-0.5 bg-indigo-500/5 rounded-r">
                                &ldquo;{details.details.executiveSummary}&rdquo;
                              </p>
                            )}
                            <EvidenceSources sources={details.details.sources} className="pt-1" />
                          </div>
                        )}

                        {/* Footer row with direct Hub link */}
                        <div className="pt-2 flex items-center justify-between border-t border-[var(--border)] text-[11px]">
                          <span className="text-[var(--muted-foreground)]">
                            Full asset verified across the Lakehouse Architect knowledge base.
                          </span>
                          <Link prefetch={false}
                            href={details.href || item.href}
                            className="font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1"
                          >
                            <span>Open in {item.page}</span>
                            <ExternalLink size={12} />
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="py-4 text-center text-xs text-[var(--muted-foreground)]">
                        Detailed content preview could not be loaded. You can view it directly on the{" "}
                        <Link prefetch={false} href={item.href} className="text-blue-400 underline font-medium">
                          {item.page}
                        </Link>{" "}
                        page.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Sentinel for infinite scroll */}
          <div ref={sentinelRef} className="h-6" />

          {/* Load More Fallback Button */}
          {visibleCount < sortedResults.length && (
            <div className="pt-2 text-center">
              <button
                onClick={() => setVisibleCount((prev) => Math.min(prev + 40, sortedResults.length))}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] transition-colors"
              >
                Load More (+40) · {sortedResults.length - visibleCount} Remaining
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
