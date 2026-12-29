"use client";

import React, { useState } from "react";
import {
  Copy,
  Check,
  Share2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Zap,
  AlertTriangle,
  Shield,
  FileCode2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { DatabricksCheatCard } from "@/types/data";

// Safe allowlist inline renderer (eliminates dangerouslySetInnerHTML XSS sink)
function renderSafeInlineHtml(input: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /<(b|strong|code|em|i|span)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.slice(lastIndex, match.index));
    }
    const tag = match[1].toLowerCase();
    const inner = renderSafeInlineHtml(match[2]);
    if (tag === "b" || tag === "strong") {
      nodes.push(<b key={key++}>{inner}</b>);
    } else if (tag === "code") {
      nodes.push(<code key={key++}>{inner}</code>);
    } else if (tag === "em" || tag === "i") {
      nodes.push(<em key={key++}>{inner}</em>);
    } else {
      nodes.push(<span key={key++}>{inner}</span>);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }
  return nodes;
}

interface DatabricksCardProps {
  card: DatabricksCheatCard;
  isHighlighted?: boolean;
}

const DOMAIN_STYLES = {
  sparksql: {
    badgeBg: "bg-sky-500/10",
    badgeText: "text-sky-700 dark:text-sky-400",
    border: "border-sky-500/30",
    dot: "bg-sky-600 dark:bg-sky-400",
  },
  pyspark: {
    badgeBg: "bg-amber-500/10",
    badgeText: "text-amber-800 dark:text-amber-400",
    border: "border-amber-500/30",
    dot: "bg-amber-600 dark:bg-amber-400",
  },
  spark_core: {
    badgeBg: "bg-purple-500/10",
    badgeText: "text-purple-700 dark:text-purple-400",
    border: "border-purple-500/30",
    dot: "bg-purple-600 dark:bg-purple-400",
  },
  python: {
    badgeBg: "bg-emerald-500/10",
    badgeText: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-500/30",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
};

const ALERT_STYLES = {
  tip: {
    icon: Lightbulb,
    container: "bg-sky-500/10 border-l-2 border-sky-500 text-sky-900 dark:text-sky-200",
    iconColor: "text-sky-600 dark:text-sky-400",
  },
  perf: {
    icon: Zap,
    container: "bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-950 dark:text-emerald-200",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  warn: {
    icon: AlertTriangle,
    container: "bg-amber-500/10 border-l-2 border-amber-500 text-amber-950 dark:text-amber-200",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  sec: {
    icon: Shield,
    container: "bg-purple-500/10 border-l-2 border-purple-500 text-purple-950 dark:text-purple-200",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
};

export function DatabricksCard({ card, isHighlighted = false }: DatabricksCardProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isExplainOpen, setIsExplainOpen] = useState<boolean>(true);

  const style = DOMAIN_STYLES[card.domain] || DOMAIN_STYLES.sparksql;

  const handleCopyCode = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(card.code);
      setCopied(true);
      toast.success("Code snippet copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy code");
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const url = `${window.location.origin}/cheat-sheet?tab=databricks&card=${card.id}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      toast.success("Direct link to card copied!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const alertConfig = card.alert ? ALERT_STYLES[card.alert.type] || ALERT_STYLES.tip : null;
  const AlertIcon = alertConfig?.icon || Lightbulb;

  return (
    <article
      id={card.id}
      className={cn(
        "group relative flex flex-col rounded-xl border bg-[var(--surface-1)] text-[var(--foreground)] p-3 sm:p-4 transition-all duration-200 shadow-xs hover:shadow-md scroll-mt-24",
        isHighlighted
          ? "border-amber-500 ring-2 ring-amber-500/40 bg-[var(--surface-2)]"
          : "border-[var(--border)] hover:border-[var(--border-hover)]"
      )}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Domain badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border",
              style.badgeBg,
              style.badgeText,
              style.border
            )}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
            {card.shortTitle}
          </span>

          {/* Tag */}
          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)]">
            {card.tag}
          </span>

          {/* Page & Card Number */}
          <span className="text-[10px] font-mono text-[var(--muted-foreground)]/80 font-semibold">
            P{card.page} • #{card.cardNumber}
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleCopyCode}
            aria-label="Copy code snippet"
            title="Copy code"
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[10px]">Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span className="text-[10px]">Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Copy card link"
            title="Share direct link"
            className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-[var(--foreground)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] transition-colors cursor-pointer"
          >
            {copiedLink ? <Check size={12} className="text-emerald-600 dark:text-emerald-400" /> : <Share2 size={12} />}
          </button>
        </div>
      </div>

      {/* Card Title */}
      <h3 className="text-sm sm:text-[15px] font-bold text-[var(--foreground)] tracking-tight mb-2.5 leading-snug">
        {card.title}
      </h3>

      {/* Code Block Container */}
      <div className="code-block-container relative mb-3 rounded-lg border border-[var(--border)] bg-[#080c15] overflow-hidden">
        <div className="code-block-header flex items-center justify-between px-3 py-1 bg-[#10141f] border-b border-slate-800/80 text-[10px] text-slate-200 font-mono">
          <div className="flex items-center gap-1.5">
            <FileCode2 size={11} className="text-slate-300" />
            <span>{card.language.toUpperCase()}</span>
          </div>
          <span className="text-[9px] text-slate-300 uppercase">DBR 15.4+</span>
        </div>
        <pre className="code-block p-3 text-[11px] sm:text-[11.5px] font-mono leading-relaxed overflow-x-auto text-slate-200 scrollbar-thin scrollbar-thumb-slate-700">
          <code>{card.code}</code>
        </pre>
      </div>

      {/* Code Breakdown & Mechanics Section */}
      {card.explain && card.explain.length > 0 && (
        <div className="mt-auto mb-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
          <button
            type="button"
            onClick={() => setIsExplainOpen(!isExplainOpen)}
            className="w-full flex items-center justify-between text-left cursor-pointer group/exp"
          >
            <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <span>🔍 Code Breakdown &amp; Engine Mechanics</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 font-mono">
                {card.explain.length} Points
              </span>
            </span>
            <span className="text-[var(--muted-foreground)] group-hover/exp:text-[var(--foreground)] transition-colors">
              {isExplainOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </span>
          </button>

          {isExplainOpen && (
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-[var(--foreground)]/90 border-t border-[var(--border)] pt-2">
              {card.explain.map((exp, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-sky-600 dark:text-sky-400 shrink-0 font-bold select-none">•</span>
                  <div className="[&>b]:text-[var(--foreground)] [&>b]:font-semibold [&>code]:font-mono [&>code]:text-[10px] [&>code]:text-sky-700 dark:[&>code]:text-sky-300 [&>code]:bg-[var(--surface-3)] [&>code]:px-1 [&>code]:py-0.2 [&>code]:rounded">
                    {renderSafeInlineHtml(exp.html || exp.text)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Callout Alert Box */}
      {card.alert && alertConfig && (
        <div
          className={cn(
            "p-2.5 rounded-md text-[11px] leading-relaxed flex items-start gap-2",
            alertConfig.container
          )}
        >
          <AlertIcon size={14} className={cn("shrink-0 mt-0.5", alertConfig.iconColor)} />
          <div className="[&>b]:font-bold [&>b]:text-[var(--foreground)] [&>code]:font-mono [&>code]:text-[10px] [&>code]:bg-black/10 dark:[&>code]:bg-black/30 [&>code]:px-1 [&>code]:rounded">
            {renderSafeInlineHtml(card.alert.html || card.alert.text)}
          </div>
        </div>
      )}
    </article>
  );
}
