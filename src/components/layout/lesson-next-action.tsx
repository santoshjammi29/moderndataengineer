"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, GitBranch } from "lucide-react";

interface LessonNextActionProps {
  /** Named next exercise or lesson */
  nextLabel: string;
  nextDescription?: string;
  nextHref: string;
  /** Parent hub to return to if the learner did not arrive from the Concept Map */
  parentLabel: string;
  parentHref: string;
}

/**
 * Standard lesson footer: one named next action + return to parent (or explicit "Back to map").
 */
export function LessonNextAction({
  nextLabel,
  nextDescription,
  nextHref,
  parentLabel,
  parentHref,
}: LessonNextActionProps) {
  const searchParams = useSearchParams();
  const fromMap = searchParams?.get("from") === "mindmap";
  const mapConcept = searchParams?.get("concept") || searchParams?.get("returnConcept");
  const returnTo = searchParams?.get("returnTo");

  const backHref = fromMap
    ? mapConcept
      ? `/concepts?view=mindmap&concept=${encodeURIComponent(mapConcept)}`
      : "/concepts?view=mindmap"
    : returnTo && returnTo.startsWith("/")
    ? returnTo
    : parentHref;

  const backLabel = fromMap ? "Back to map" : `Back to ${parentLabel}`;

  return (
    <section
      aria-label="Next step"
      className="mineral-card mt-8 rounded-2xl border border-[var(--mineral-border,var(--border))] bg-[var(--mineral-glass-bg,var(--surface-1))] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div className="space-y-1 min-w-0">
        <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          Recommended next step
        </span>
        <h2 className="text-sm sm:text-base font-bold text-[var(--foreground)] break-words">
          {nextLabel}
        </h2>
        {nextDescription && (
          <p className="text-xs text-[var(--muted-foreground)] break-words">
            {nextDescription}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link prefetch={false}
          href={backHref}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--foreground)] transition-colors"
        >
          {fromMap ? <GitBranch size={13} aria-hidden="true" /> : <ArrowLeft size={13} aria-hidden="true" />}
          <span>{backLabel}</span>
        </Link>
        <Link prefetch={false}
          href={nextHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border e-ink:border-[#111111] transition-colors"
        >
          <span>{nextLabel}</span>
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
