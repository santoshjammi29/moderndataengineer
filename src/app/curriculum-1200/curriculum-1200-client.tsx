"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  ExternalLink,
  FlaskConical,
  FolderKanban,
  Layers,
  Search,
  Sparkles,
  WrapText,
  X,
} from "lucide-react";
import type {
  Curriculum1200Dataset,
  CurriculumModule,
  CurriculumTrack,
} from "@/types/data";

type ActiveView = "tracks" | "projects" | "labs";

const TRACK_BADGE_CLASSES: Record<string, string> = {
  sql: "bg-sky-700 text-white e-ink:bg-[#111111] e-ink:text-white",
  spark: "bg-amber-700 text-white e-ink:bg-[#111111] e-ink:text-white",
  syn: "bg-cyan-700 text-white e-ink:bg-[#111111] e-ink:text-white",
  adf: "bg-indigo-700 text-white e-ink:bg-[#111111] e-ink:text-white",
  ops: "bg-emerald-700 text-white e-ink:bg-[#111111] e-ink:text-white",
  ai: "bg-rose-700 text-white e-ink:bg-[#111111] e-ink:text-white",
};

interface Curriculum1200ClientProps {
  dataset: Curriculum1200Dataset;
}

export function Curriculum1200Client({ dataset }: Curriculum1200ClientProps) {
  const searchParams = useSearchParams();
  const initialView = (searchParams.get("view") || "tracks").toLowerCase();
  const resolvedInitialView: ActiveView =
    initialView === "projects" || initialView === "labs" ? initialView : "tracks";

  const initialTrack = searchParams.get("track") || dataset.tracks[0]?.id || "sql";

  const [view, setView] = useState<ActiveView>(resolvedInitialView);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    dataset.tracks.some((t) => t.id === initialTrack) ? initialTrack : "sql"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [wrapCode, setWrapCode] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const firstMod = dataset.tracks.find((t) => t.id === initialTrack)?.modules[0]?.id;
    return firstMod ? { [firstMod]: true } : {};
  });
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const activeTrack: CurriculumTrack | undefined = useMemo(
    () => dataset.tracks.find((t) => t.id === selectedTrackId) ?? dataset.tracks[0],
    [dataset.tracks, selectedTrackId]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules: CurriculumModule[] = useMemo(() => {
    if (!activeTrack) return [];
    if (!normalizedQuery) return activeTrack.modules;
    return activeTrack.modules.filter((m) => {
      if (
        m.id.toLowerCase().includes(normalizedQuery) ||
        m.title.toLowerCase().includes(normalizedQuery)
      ) {
        return true;
      }
      if (
        m.concepts.some(
          (c) =>
            c.id.toLowerCase().includes(normalizedQuery) ||
            c.title.toLowerCase().includes(normalizedQuery) ||
            c.definition.toLowerCase().includes(normalizedQuery) ||
            c.example.code.toLowerCase().includes(normalizedQuery) ||
            (c.interpretation?.toLowerCase().includes(normalizedQuery) ?? false)
        )
      ) {
        return true;
      }
      if (
        m.interview_drills.some(
          (q) =>
            q.question.toLowerCase().includes(normalizedQuery) ||
            q.answer.toLowerCase().includes(normalizedQuery)
        )
      ) {
        return true;
      }
      if (
        m.advanced_case &&
        (m.advanced_case.topic.toLowerCase().includes(normalizedQuery) ||
          m.advanced_case.symptom.toLowerCase().includes(normalizedQuery) ||
          m.advanced_case.diagnostic_check.toLowerCase().includes(normalizedQuery))
      ) {
        return true;
      }
      return false;
    });
  }, [activeTrack, normalizedQuery]);

  const filteredProjects = useMemo(() => {
    if (!normalizedQuery) return dataset.projects;
    return dataset.projects.filter(
      (p) =>
        p.id.toLowerCase().includes(normalizedQuery) ||
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.scenario.toLowerCase().includes(normalizedQuery) ||
        p.deliverable.toLowerCase().includes(normalizedQuery) ||
        p.module_ids.some((mid) => mid.toLowerCase().includes(normalizedQuery))
    );
  }, [dataset.projects, normalizedQuery]);

  const filteredLabs = useMemo(() => {
    if (!normalizedQuery) return dataset.verification_labs;
    return dataset.verification_labs.filter(
      (lab) =>
        lab.id.toLowerCase().includes(normalizedQuery) ||
        lab.title.toLowerCase().includes(normalizedQuery) ||
        lab.module_id.toLowerCase().includes(normalizedQuery) ||
        lab.task.toLowerCase().includes(normalizedQuery) ||
        lab.explanation.toLowerCase().includes(normalizedQuery)
    );
  }, [dataset.verification_labs, normalizedQuery]);

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAnswer = (id: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectTrack = (trackId: string) => {
    setSelectedTrackId(trackId);
    const firstMod = dataset.tracks.find((t) => t.id === trackId)?.modules[0]?.id;
    if (firstMod) {
      setExpandedModules((prev) => ({ ...prev, [firstMod]: true }));
    }
  };

  return (
    <div className="min-h-screen text-[var(--foreground)]">
      <div className="w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Header */}
        <header className="mineral-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-700 text-white px-2.5 py-0.5 text-xs font-semibold e-ink:bg-transparent e-ink:border e-ink:border-[#111111] e-ink:text-[#111111]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              v{dataset.version}
            </span>
            <span className="text-xs text-[var(--muted-foreground)]">
              Updated {dataset.date}
            </span>
            <Link
              href="/azure-sql"
              className="mineral-well inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Deep dive: Azure SQL 200</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-2 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight [text-wrap:balance]">
              {dataset.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] max-w-4xl [text-wrap:pretty]">
              {dataset.usage.study}
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {[
              { label: "Tracks", value: dataset.counts.tracks },
              { label: "Modules", value: dataset.counts.modules },
              { label: "Concepts", value: dataset.counts.concepts },
              { label: "Drills", value: dataset.counts.interview_drills },
              { label: "Cases", value: dataset.counts.advanced_cases },
              { label: "Projects", value: dataset.counts.projects },
              { label: "Verified Labs", value: dataset.counts.verified_labs },
            ].map((stat) => (
              <div
                key={stat.label}
                className="mineral-well rounded-xl px-3 py-2 min-w-0"
              >
                <div className="font-mono text-lg font-bold leading-tight">
                  {stat.value.toLocaleString()}
                </div>
                <div className="text-xs text-[var(--muted-foreground)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </header>

        {/* Controls Bar */}
        <section
          aria-label="Curriculum controls"
          className="mineral-well flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl p-3 sm:p-4"
        >
          {/* View Tabs */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Curriculum views">
            {[
              { id: "tracks" as const, label: "6 Tracks (1,200)", icon: Layers },
              { id: "projects" as const, label: "Projects (12)", icon: FolderKanban },
              { id: "labs" as const, label: "Verified Labs (12)", icon: FlaskConical },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setView(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-sky-700 text-white e-ink:bg-[#111111] e-ink:text-white"
                      : "border border-[var(--border)] bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Code Wrap */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 lg:max-w-md min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search concepts, code, drills, projects..."
                aria-label="Search curriculum"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-9 pr-8 py-1.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-sky-700"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setWrapCode((w) => !w)}
              aria-pressed={wrapCode}
              title="Toggle code line wrapping"
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium border border-[var(--border)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                wrapCode
                  ? "bg-emerald-700 text-white border-emerald-700 e-ink:bg-[#111111] e-ink:text-white e-ink:border-[#111111]"
                  : "bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              }`}
            >
              <WrapText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wrap</span>
            </button>
          </div>
        </section>

        {/* Track Selector View */}
        {view === "tracks" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {dataset.tracks.map((track) => {
                const isSelected = track.id === activeTrack?.id;
                const badgeClass = TRACK_BADGE_CLASSES[track.id] || "bg-sky-700 text-white e-ink:bg-[#111111] e-ink:text-white";
                const conceptCount = track.modules.reduce((acc, m) => acc + m.concepts.length, 0);
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => selectTrack(track.id)}
                    aria-pressed={isSelected}
                    className={`mineral-card text-left p-4 transition-colors cursor-pointer min-w-0 ${
                      isSelected
                        ? "border-sky-700 ring-1 ring-sky-700 e-ink:ring-[#111111]"
                        : "hover:bg-[var(--surface-hover)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`inline-flex rounded px-2 py-0.5 text-xs font-mono font-semibold uppercase ${badgeClass}`}>
                        {track.id}
                      </span>
                      <span className="font-mono text-xs text-[var(--muted-foreground)]">
                        {track.modules.length} mod · {conceptCount} concepts
                      </span>
                    </div>
                    <h2 className="text-base font-semibold leading-snug [overflow-wrap:anywhere]">
                      {track.title}
                    </h2>
                    <div className="mt-1.5 text-xs text-[var(--muted-foreground)] font-mono [overflow-wrap:anywhere]">
                      {track.source_pdf}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeTrack && (
              <section className="space-y-3" aria-label={`${activeTrack.title} modules`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-5 h-5 text-sky-700 dark:text-sky-400 e-ink:text-[#111111] shrink-0" aria-hidden="true" />
                    <h2 className="text-xl font-bold [text-wrap:balance]">{activeTrack.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next: Record<string, boolean> = {};
                        for (const m of filteredModules) next[m.id] = true;
                        setExpandedModules(next);
                      }}
                      className="mineral-well rounded-lg px-2.5 py-1 text-xs font-medium hover:bg-[var(--surface-hover)] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Expand all
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedModules({})}
                      className="mineral-well rounded-lg px-2.5 py-1 text-xs font-medium hover:bg-[var(--surface-hover)] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Collapse all
                    </button>
                  </div>
                </div>

                {filteredModules.length === 0 ? (
                  <div className="mineral-card p-6 text-sm text-[var(--muted-foreground)]">
                    No modules matched &ldquo;{searchQuery}&rdquo; in this track.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredModules.map((mod) => {
                      const isOpen = normalizedQuery.length > 0 || Boolean(expandedModules[mod.id]);
                      return (
                        <article
                          key={mod.id}
                          className="mineral-card overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => toggleModule(mod.id)}
                            aria-expanded={isOpen}
                            aria-label={`${isOpen ? "Collapse" : "Expand"} module ${mod.id}: ${mod.title}`}
                            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-mono text-xs font-semibold rounded bg-[var(--background)] border border-[var(--border)] px-2 py-0.5 shrink-0">
                                {mod.id}
                              </span>
                              <h3 className="text-base font-semibold [overflow-wrap:anywhere]">
                                {mod.title}
                              </h3>
                              <span className="text-xs text-[var(--muted-foreground)]">
                                {mod.concepts.length} concepts · {mod.interview_drills.length} drills
                              </span>
                              {mod.project_ids.map((pid) => (
                                <button
                                  key={pid}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setView("projects");
                                    setSearchQuery(pid);
                                  }}
                                  className="rounded bg-indigo-700 text-white px-2 py-0.5 text-xs font-mono cursor-pointer e-ink:bg-[#111111] e-ink:text-white"
                                >
                                  {pid}
                                </button>
                              ))}
                              {mod.lab_ids.map((lid) => (
                                <button
                                  key={lid}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setView("labs");
                                    setSearchQuery(lid);
                                  }}
                                  className="rounded bg-emerald-700 text-white px-2 py-0.5 text-xs font-mono cursor-pointer e-ink:bg-[#111111] e-ink:text-white"
                                >
                                  {lid}
                                </button>
                              ))}
                            </div>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="border-t border-[var(--border)] p-4 space-y-5">
                              {/* Concepts */}
                              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                                {mod.concepts.map((c) => (
                                  <div
                                    key={c.id}
                                    className="mineral-well rounded-xl p-3.5 space-y-2 min-w-0"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span className="font-mono text-xs text-[var(--muted-foreground)] shrink-0">
                                          {c.id}
                                        </span>
                                        <h4 className="text-sm font-semibold [overflow-wrap:anywhere]">
                                          {c.title}
                                        </h4>
                                      </div>
                                      <span className="font-mono text-xs rounded border border-[var(--border)] px-1.5 py-0.5 shrink-0">
                                        {c.example.language} · p.{c.source_page}
                                      </span>
                                    </div>
                                    <p className="text-sm text-[var(--muted-foreground)] [text-wrap:pretty] [overflow-wrap:anywhere]">
                                      {c.definition}
                                    </p>
                                    <pre
                                      className={`rounded-md border border-[var(--border)] bg-[var(--surface-1)] p-2.5 text-xs font-mono overflow-x-auto ${
                                        wrapCode ? "whitespace-pre-wrap break-words" : "whitespace-pre"
                                      }`}
                                    >
                                      <code>{c.example.code}</code>
                                    </pre>
                                    {c.interpretation && (
                                      <p className="text-xs text-[var(--muted-foreground)] [text-wrap:pretty] [overflow-wrap:anywhere]">
                                        <strong className="text-[var(--foreground)]">Note:</strong>{" "}
                                        {c.interpretation}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>

                              {/* Interview Drills */}
                              <div className="space-y-2">
                                <h4 className="text-sm font-semibold flex items-center gap-1.5">
                                  <Code2 className="w-4 h-4 text-sky-700 dark:text-sky-400 e-ink:text-[#111111]" aria-hidden="true" />
                                  <span>Interview Drills ({mod.interview_drills.length})</span>
                                </h4>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                  {mod.interview_drills.map((q) => {
                                    const show = Boolean(revealedAnswers[q.id]);
                                    return (
                                      <div
                                        key={q.id}
                                        className="mineral-well rounded-xl p-3.5 space-y-2 min-w-0"
                                      >
                                        <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted-foreground)] font-mono">
                                          <span>{q.id}</span>
                                          <span>p.{q.source_page}</span>
                                        </div>
                                        <p className="text-sm font-medium [text-wrap:pretty]">
                                          {q.question}
                                        </p>
                                        <button
                                          type="button"
                                          onClick={() => toggleAnswer(q.id)}
                                          aria-expanded={show}
                                          aria-label={`${show ? "Hide" : "Reveal"} answer for ${q.id}`}
                                          className="inline-flex items-center gap-1 rounded bg-sky-700 text-white px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 e-ink:bg-[#111111] e-ink:text-white"
                                        >
                                          {show ? "Hide answer" : "Show answer"}
                                        </button>
                                        {show && (
                                          <p className="text-sm text-[var(--muted-foreground)] border-t border-[var(--border)] pt-2 [text-wrap:pretty]">
                                            {q.answer}
                                          </p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Advanced Case */}
                              {mod.advanced_case && (
                                <div className="mineral-well rounded-xl border-amber-700/40 p-4 space-y-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded bg-amber-700 text-white px-2 py-0.5 text-xs font-semibold e-ink:bg-[#111111] e-ink:text-white">
                                      Advanced Case
                                    </span>
                                    <h4 className="text-sm font-semibold">
                                      {mod.advanced_case.topic}
                                    </h4>
                                  </div>
                                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                                    <div>
                                      <dt className="font-semibold">Symptom</dt>
                                      <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                                        {mod.advanced_case.symptom}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="font-semibold">Diagnostic check</dt>
                                      <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                                        {mod.advanced_case.diagnostic_check}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="font-semibold">Decision &amp; trade-off</dt>
                                      <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                                        {mod.advanced_case.decision_and_tradeoff}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="font-semibold">Acceptance test</dt>
                                      <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                                        {mod.advanced_case.acceptance_test}
                                      </dd>
                                    </div>
                                  </dl>
                                </div>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* Projects View */}
        {view === "projects" && (
          <section aria-label="Cross-track projects" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="mineral-card p-5 space-y-3 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-indigo-700 text-white px-2 py-0.5 text-xs font-mono font-semibold e-ink:bg-[#111111] e-ink:text-white">
                    {project.id}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.module_ids.map((mid) => {
                      const trackId = mid.split("-")[0];
                      return (
                        <button
                          key={mid}
                          type="button"
                          onClick={() => {
                            setSelectedTrackId(trackId);
                            setExpandedModules((prev) => ({ ...prev, [mid]: true }));
                            setView("tracks");
                            setSearchQuery(mid);
                          }}
                          className="mineral-well rounded px-2 py-0.5 text-xs font-mono hover:bg-[var(--surface-hover)] cursor-pointer"
                        >
                          {mid}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{project.title}</h2>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="font-semibold">Scenario</dt>
                    <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                      {project.scenario}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Deliverable</dt>
                    <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                      {project.deliverable}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Acceptance test</dt>
                    <dd className="text-[var(--muted-foreground)] [text-wrap:pretty]">
                      {project.acceptance_test}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </section>
        )}

        {/* Verification Labs View */}
        {view === "labs" && (
          <section aria-label="Verified Python 3 labs" className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredLabs.map((lab) => (
              <article
                key={lab.id}
                className="mineral-card p-5 space-y-3 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-700 text-white px-2 py-0.5 text-xs font-mono font-semibold e-ink:bg-[#111111] e-ink:text-white">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      {lab.id}
                    </span>
                    <span className="mineral-well rounded px-2 py-0.5 text-xs font-mono">
                      {lab.module_id}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[var(--muted-foreground)]">
                    {lab.language} · verified locally
                  </span>
                </div>
                <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{lab.title}</h2>
                <p className="text-sm text-[var(--muted-foreground)] [text-wrap:pretty]">
                  {lab.task}
                </p>
                <pre
                  className={`rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs font-mono overflow-x-auto ${
                    wrapCode ? "whitespace-pre-wrap break-words" : "whitespace-pre"
                  }`}
                >
                  <code>{lab.code}</code>
                </pre>
                <div className="mineral-well rounded-lg px-3 py-2 text-xs font-mono [overflow-wrap:anywhere]">
                  <span className="font-semibold">expected_result:</span>{" "}
                  {JSON.stringify(lab.expected_result)}
                </div>
                <p className="text-xs sm:text-sm text-[var(--muted-foreground)] [text-wrap:pretty]">
                  {lab.explanation}
                </p>
              </article>
            ))}
          </section>
        )}

        {/* Provenance / Execution Note */}
        <footer className="mineral-well rounded-xl p-4 text-xs text-[var(--muted-foreground)] space-y-1">
          <p>
            <strong className="text-[var(--foreground)]">Scope:</strong> {dataset.usage.scope}
          </p>
          <p>
            <strong className="text-[var(--foreground)]">Execution:</strong>{" "}
            {dataset.usage.execution}
          </p>
        </footer>
      </div>
    </div>
  );
}
