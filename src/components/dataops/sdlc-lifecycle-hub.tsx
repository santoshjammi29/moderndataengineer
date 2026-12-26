"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  CheckCircle2,
  Workflow,
  Folder,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SDLC_PHASES,
  SDLC_LIFECYCLE_GATES,
  SdlcPhase,
  SdlcTopic,
} from "@/data/sdlc-lifecycle-data";
import { SdlcPipelineFlow } from "./sdlc-pipeline-flow";

export function SdlcLifecycleHub() {
  const [selectedPhaseNumber, setSelectedPhaseNumber] = useState<number>(1);
  const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeViewMode, setActiveViewMode] = useState<"phases" | "gates">("phases");

  const stageGroups = [
    "ALL",
    "Discovery & Design",
    "Build & Test",
    "Deployment & Infrastructure",
    "Operations & Reliability",
    "Maintenance & Retirement",
  ] as const;

  const activePhase = useMemo(() => {
    return (
      SDLC_PHASES.find((p) => p.phaseNumber === selectedPhaseNumber) ||
      SDLC_PHASES[0]
    );
  }, [selectedPhaseNumber]);

  // Search filtering
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();
    const results: Array<{ phase: SdlcPhase; topic: SdlcTopic }> = [];

    SDLC_PHASES.forEach((phase) => {
      phase.topics.forEach((topic) => {
        if (
          topic.title.toLowerCase().includes(q) ||
          topic.summary.toLowerCase().includes(q) ||
          topic.labFolder.toLowerCase().includes(q) ||
          phase.title.toLowerCase().includes(q)
        ) {
          results.push({ phase, topic });
        }
      });
    });

    return results;
  }, [searchQuery]);

  const filteredPhases = useMemo(() => {
    if (selectedGroup === "ALL") return SDLC_PHASES;
    return SDLC_PHASES.filter((p) => p.stageGroup === selectedGroup);
  }, [selectedGroup]);

  return (
    <div className="space-y-4">
      {/* ── Subnav & View Controls ──────────────────────────────────── */}
      <div className="mineral-well flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 e-ink:!bg-transparent e-ink:!border-[#111111] flex items-center justify-center text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] shrink-0">
            <Workflow size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--foreground)]">
                Enterprise 360° Data Engineering SDLC
              </h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border-[#111111]">
                19 Phases · 152 Controls · 8 Gates
              </span>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Grounded in NIST SSDF, Google SRE, and Google Cloud Well-Architected Framework.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setActiveViewMode("phases")}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer",
              activeViewMode === "phases"
                ? "bg-blue-700 text-white shadow-xs e-ink:!bg-[#111111] e-ink:!text-white"
                : "bg-[var(--surface-2)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            19 Lifecycle Phases
          </button>
          <button
            type="button"
            onClick={() => setActiveViewMode("gates")}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer",
              activeViewMode === "gates"
                ? "bg-blue-700 text-white shadow-xs e-ink:!bg-[#111111] e-ink:!text-white"
                : "bg-[var(--surface-2)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            8 Lifecycle Gates
          </button>
        </div>
      </div>

      {/* ── Interactive SDLC Lifecycle Flow Diagram ──────────────────── */}
      <SdlcPipelineFlow
        onSelectPhase={(phaseNum) => {
          setSelectedPhaseNumber(phaseNum);
          setActiveViewMode("phases");
        }}
      />

      {/* ── Search Bar ─────────────────────────────────────────────── */}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search 152 controls (e.g. data contracts, threat modeling, canary, rollback, SLSA)..."
          className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-hidden focus:border-blue-500 transition-colors"
        />
      </div>

      {/* ── Search Results (if searching) ───────────────────────────── */}
      {searchResults ? (
        <div className="mineral-surface rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="text-xs text-[var(--muted-foreground)] flex items-center justify-between">
            <span>Found <strong className="text-[var(--foreground)]">{searchResults.length}</strong> matching controls</span>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] hover:underline text-[11px] font-medium cursor-pointer"
            >
              Clear search
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {searchResults.map(({ phase, topic }) => (
              <div
                key={topic.id}
                onClick={() => {
                  setSelectedPhaseNumber(phase.phaseNumber);
                  setActiveViewMode("phases");
                  setSearchQuery("");
                }}
                className="mineral-card p-3 rounded-xl hover:border-blue-500/40 cursor-pointer transition-all space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] flex-wrap">
                  <span className="font-mono text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] font-bold">
                    Phase {phase.phaseNumber} ({phase.shortTitle}) · Control #{topic.code}
                  </span>
                  <span className="text-[var(--muted-foreground)] font-mono [overflow-wrap:anywhere]">
                    {topic.labFolder}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[var(--foreground)] [overflow-wrap:anywhere]">
                  {topic.title}
                </h4>
                <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                  {topic.summary}
                </p>

                <div className="flex items-center justify-between pt-1.5 border-t border-[var(--border)]/60 text-[11px] gap-2 flex-wrap">
                  <span className="text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] font-medium">
                    View Phase {phase.phaseNumber} Controls →
                  </span>
                  <div className="flex items-center gap-2 shrink-0 font-medium">
                    <Link prefetch={false}
                      href={`/concepts?q=${encodeURIComponent(topic.title)}`}
                      className="text-emerald-700 dark:text-emerald-400 e-ink:!text-[#111111] hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Concept
                    </Link>
                    <Link prefetch={false}
                      href={`/architecture?search=${encodeURIComponent(topic.title)}`}
                      className="text-purple-700 dark:text-purple-400 e-ink:!text-[#111111] hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Design
                    </Link>
                    <Link prefetch={false}
                      href={`/qa-prep?q=${encodeURIComponent(topic.title)}`}
                      className="text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] hover:underline flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Drill QA</span>
                      <ArrowRight size={10} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeViewMode === "gates" ? (
        /* ── 8 LIFECYCLE GATES & EVIDENCE VIEW ────────────────────────── */
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {SDLC_LIFECYCLE_GATES.map((gate, idx) => (
              <div
                key={idx}
                className="mineral-card rounded-2xl p-3.5 space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border-[#111111]">
                      Gate #{idx + 1}
                    </span>
                    <span className="text-[11px] text-[var(--muted-foreground)]">
                      Phases {gate.phaseNumbers.join(", ")}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--foreground)]">
                    {gate.gate} Gate
                  </h3>
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                    {gate.evidence}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] gap-2">
                  <span className="text-emerald-700 dark:text-emerald-400 e-ink:!text-[#111111] flex items-center gap-1 font-medium">
                    <CheckCircle2 size={12} />
                    Audit Verified
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPhaseNumber(gate.phaseNumbers[0]);
                      setActiveViewMode("phases");
                    }}
                    className="text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] hover:underline font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Phase {gate.phaseNumbers[0]} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ── 19 LIFECYCLE PHASES WORKBENCH ────────────────────────────── */
        <div className="space-y-4">
          {/* Stage Group Filter Pills */}
          <div className="mineral-well flex flex-wrap items-center gap-1.5 p-2 rounded-xl">
            {stageGroups.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={cn(
                  "px-2.5 py-1 text-[11px] font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer",
                  selectedGroup === group
                    ? "bg-blue-700 text-white border-blue-700 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111]"
                    : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]"
                )}
              >
                {group === "ALL" ? "All 19 Phases" : group}
              </button>
            ))}
          </div>

          {/* Phase Grid Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-1.5">
            {filteredPhases.map((phase) => {
              const isActive = phase.phaseNumber === selectedPhaseNumber;
              return (
                <button
                  key={phase.phaseNumber}
                  type="button"
                  onClick={() => setSelectedPhaseNumber(phase.phaseNumber)}
                  className={cn(
                    "p-2 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between gap-1 cursor-pointer",
                    isActive
                      ? "bg-blue-600/10 border-blue-600 text-blue-700 dark:text-blue-400 e-ink:!bg-[#111111] e-ink:!text-white e-ink:!border-[#111111] shadow-xs"
                      : "mineral-card text-[var(--muted-foreground)] hover:border-[var(--border-hover)] hover:text-[var(--foreground)]"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[11px] font-mono font-bold">
                      {String(phase.phaseNumber).padStart(2, "0")}
                    </span>
                    <span className="text-xs">{phase.icon}</span>
                  </div>
                  <div className={cn("text-[11px] font-bold [overflow-wrap:anywhere] w-full", isActive ? "text-blue-800 dark:text-blue-300 e-ink:!text-white" : "text-[var(--foreground)]")}>
                    {phase.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Phase Detailed Inspector */}
          <div className="mineral-surface rounded-2xl p-4 sm:p-5 space-y-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border-[#111111]">
                    Phase {String(activePhase.phaseNumber).padStart(2, "0")} / 19
                  </span>
                  <span className="text-xs text-[var(--muted-foreground)] font-semibold">
                    {activePhase.stageGroup}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2 [overflow-wrap:anywhere]">
                  <span>{activePhase.icon}</span>
                  <span>{activePhase.title}</span>
                </h3>
              </div>

              {/* Research Anchors */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-[var(--muted-foreground)]">Research Anchors:</span>
                {activePhase.researchAnchors.map((anchor, idx) => (
                  <a
                    key={idx}
                    href={anchor.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-[var(--surface-2)] text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] border border-[var(--border)] hover:border-blue-500/40 hover:underline"
                  >
                    <span>{anchor.label}</span>
                    <ExternalLink size={10} />
                  </a>
                ))}
              </div>
            </div>

            {/* 8 Controls in this Phase */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activePhase.topics.map((topic) => (
                <div
                  key={topic.id}
                  className="mineral-card p-3 rounded-xl hover:border-[var(--border-hover)] transition-all space-y-1.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 e-ink:!bg-transparent e-ink:!text-[#111111] e-ink:!border-[#111111]">
                        Control #{topic.code}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                        {topic.labFolder}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-[var(--foreground)] leading-snug [overflow-wrap:anywhere]">
                      {topic.title}
                    </h4>
                    <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed [overflow-wrap:anywhere]">
                      {topic.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]/60 text-[11px] gap-2 flex-wrap">
                    <span className="text-[var(--muted-foreground)] flex items-center gap-1 min-w-0">
                      <Folder size={11} className="text-amber-700 dark:text-amber-400 e-ink:!text-[#111111] shrink-0" />
                      <span className="[overflow-wrap:anywhere]">labs/15-end-to-end-sdlc/{topic.labFolder}</span>
                    </span>
                    <div className="flex items-center gap-2 shrink-0 font-medium">
                      <Link prefetch={false}
                        href={`/concepts?q=${encodeURIComponent(topic.title)}`}
                        className="text-emerald-700 dark:text-emerald-400 e-ink:!text-[#111111] hover:underline"
                        title="View Related Concepts"
                      >
                        Concept
                      </Link>
                      <Link prefetch={false}
                        href={`/architecture?search=${encodeURIComponent(topic.title)}`}
                        className="text-purple-700 dark:text-purple-400 e-ink:!text-[#111111] hover:underline"
                        title="Explore System Design"
                      >
                        Design
                      </Link>
                      <Link prefetch={false}
                        href={`/qa-prep?q=${encodeURIComponent(topic.title)}`}
                        className="text-blue-700 dark:text-blue-400 e-ink:!text-[#111111] hover:underline flex items-center gap-0.5"
                        title="Launch Interview Drill"
                      >
                        <span>Drill QA</span>
                        <ArrowRight size={10} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Prev / Next Phase Navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
              <button
                disabled={activePhase.phaseNumber === 1}
                onClick={() => setSelectedPhaseNumber((prev) => Math.max(1, prev - 1))}
                className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--surface-3)]"
              >
                ← Previous Phase
              </button>
              <span className="text-xs text-[var(--muted-foreground)]">
                Phase {activePhase.phaseNumber} of 19
              </span>
              <button
                disabled={activePhase.phaseNumber === 19}
                onClick={() => setSelectedPhaseNumber((prev) => Math.min(19, prev + 1))}
                className="px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--surface-3)]"
              >
                Next Phase →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
