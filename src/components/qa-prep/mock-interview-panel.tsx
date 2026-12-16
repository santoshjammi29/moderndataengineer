"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  ChevronRight,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  BookmarkPlus,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  MOCK_INTERVIEW_ROUNDS,
  MockInterviewRound,
} from "@/data/mock-interviews-data";

const REVIEW_QUEUE_KEY = "mde_review_queue_v1";

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function MockInterviewPanel({ onExitToBank }: { onExitToBank?: () => void }) {
  const [activeRound, setActiveRound] = useState<MockInterviewRound | null>(null);
  const [promptIndex, setPromptIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [scratchpad, setScratchpad] = useState<Record<string, string>>({});
  const [revealedFollowUps, setRevealedFollowUps] = useState<Record<string, number>>({});
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});
  const [showGoal, setShowGoal] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          toast.info("Mock round timer finished — score your observable decisions below.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, secondsLeft]);

  const startRound = (round: MockInterviewRound) => {
    setActiveRound(round);
    setPromptIndex(0);
    setSecondsLeft(round.durationMinutes * 60);
    setIsRunning(true);
    setRevealedFollowUps({});
    setCheckedCriteria({});
    setShowGoal({});
    setFinished(false);
  };

  const toggleCriterion = (id: string) => {
    setCheckedCriteria((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const revealNextFollowUp = (promptId: string, maxCount: number) => {
    setRevealedFollowUps((prev) => ({
      ...prev,
      [promptId]: Math.min(maxCount, (prev[promptId] || 0) + 1),
    }));
  };

  const saveMissedToStudio = () => {
    if (!activeRound) return;
    const missed = activeRound.prompts.flatMap((p) =>
      p.criteria
        .filter((c) => !checkedCriteria[c.id])
        .map((c) => ({
          id: `mock-miss-${c.id}`,
          title: `${p.title}: ${c.label}`,
          reason: `Missed during ${activeRound.title} (${c.level} bar)`,
          href: `/qa-prep?mode=mock`,
          retryHref: c.retryHref,
        }))
    );

    if (missed.length === 0) {
      toast.success("Zero missed criteria — every decision checked!");
      return;
    }

    try {
      const existingRaw = localStorage.getItem(REVIEW_QUEUE_KEY);
      const existing: Array<{ id: string }> = existingRaw ? JSON.parse(existingRaw) : [];
      const seen = new Set(existing.map((e) => e.id));
      const newlyAdded = missed.filter((m) => !seen.has(m.id));
      const alreadyQueued = missed.length - newlyAdded.length;
      if (newlyAdded.length === 0) {
        toast.info(`All ${alreadyQueued} missed item(s) are already in My Studio Review Queue`);
        return;
      }
      const merged = [...existing, ...newlyAdded];
      localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(merged));
      toast.success(
        alreadyQueued > 0
          ? `Added ${newlyAdded.length} new item(s) to Review Queue (${alreadyQueued} already queued)`
          : `Added ${newlyAdded.length} missed item(s) to My Studio Review Queue`
      );
    } catch {
      toast.error("Could not save to local storage");
    }
  };

  // ── Round Selection Screen (Default entry for /qa-prep?mode=mock) ──
  if (!activeRound) {
    return (
      <section aria-labelledby="mock-round-select-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 id="mock-round-select-heading" className="text-lg sm:text-xl font-bold text-[var(--foreground)]">
              Mock Interviews — Select a Timed Round
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-0.5">
              Separate from untimed study. Attempt each brief cold, reveal interviewer constraint shocks progressively, and score observable decisions.
            </p>
          </div>
          {onExitToBank && (
            <button
              type="button"
              onClick={onExitToBank}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] cursor-pointer self-start"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>Untimed Question Bank</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {MOCK_INTERVIEW_ROUNDS.map((round) => (
            <div
              key={round.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-5 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-700 text-white text-[10px] font-bold uppercase tracking-wider">
                    <Timer size={11} aria-hidden="true" />
                    <span>{round.durationMinutes} min</span>
                  </span>
                  <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
                    {round.prompts.length} {round.prompts.length === 1 ? "case" : "cases"}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--foreground)]">{round.title}</h3>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{round.subtitle}</p>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{round.description}</p>
              </div>

              <button
                type="button"
                onClick={() => startRound(round)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Play size={13} aria-hidden="true" />
                <span>Start {round.durationMinutes}-Minute Round</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // ── Active Mock Round View ──
  const currentPrompt = activeRound.prompts[promptIndex];
  const revealedCount = revealedFollowUps[currentPrompt.id] || 0;
  const allCriteria = activeRound.prompts.flatMap((p) => p.criteria);
  const scoredCount = allCriteria.filter((c) => checkedCriteria[c.id]).length;
  const missedCriteria = allCriteria.filter((c) => !checkedCriteria[c.id]);

  return (
    <section aria-label={activeRound.title} className="space-y-4">
      {/* Top Timer & Round Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setActiveRound(null);
            }}
            className="p-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--foreground)] cursor-pointer"
            aria-label="Back to round selection"
          >
            <ArrowLeft size={14} />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[var(--foreground)] break-words">
              {activeRound.title}
            </h2>
            <div className="text-[11px] text-[var(--muted-foreground)]">
              Case {promptIndex + 1} of {activeRound.prompts.length} · Scored {scoredCount}/{allCriteria.length} decisions
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            aria-live="off"
            className={cn(
              "px-3 py-1.5 rounded-lg font-mono text-sm font-bold border",
              secondsLeft <= 300
                ? "bg-amber-700 text-white border-amber-700"
                : "bg-[var(--surface-2)] text-[var(--foreground)] border-[var(--border)]"
            )}
          >
            {formatSeconds(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="p-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--foreground)] cursor-pointer"
            aria-label={isRunning ? "Pause timer" : "Resume timer"}
          >
            {isRunning ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(activeRound.durationMinutes * 60);
              setIsRunning(false);
            }}
            className="p-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-[var(--foreground)] cursor-pointer"
            aria-label="Reset timer"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setFinished(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
          >
            Finish &amp; Score
          </button>
        </div>
      </div>

      {/* Round Summary / Debrief */}
      {finished ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                Round Debrief — {scoredCount} / {allCriteria.length} Observable Decisions Met
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Every missed criterion links directly to one targeted retry problem.
              </p>
            </div>
            <button
              type="button"
              onClick={saveMissedToStudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer shrink-0"
            >
              <BookmarkPlus size={14} aria-hidden="true" />
              <span>Save Missed to My Studio</span>
            </button>
          </div>

          {missedCriteria.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-[var(--foreground)]">
              Strong round! You checked every observable decision across all cases.
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Missed Decisions &amp; Targeted Retries ({missedCriteria.length})
              </div>
              {missedCriteria.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[10px] uppercase px-1.5 py-0.5 rounded bg-amber-700 text-white mr-2">
                      {c.level}
                    </span>
                    <span className="text-[var(--foreground)] break-words">{c.label}</span>
                  </div>
                  <Link prefetch={false}
                    href={c.retryHref}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-semibold shrink-0"
                  >
                    <span>{c.retryLabel}</span>
                    <ChevronRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() => setFinished(false)}
              className="px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold cursor-pointer"
            >
              Return to Cases
            </button>
            <button
              type="button"
              onClick={() => setActiveRound(null)}
              className="px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold cursor-pointer"
            >
              Choose Another Round
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Case Tabs if > 1 prompt */}
          {activeRound.prompts.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeRound.prompts.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPromptIndex(idx)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer",
                    idx === promptIndex
                      ? "bg-blue-700 text-white"
                      : "bg-[var(--surface-2)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                >
                  Case {idx + 1}: {p.domain}
                </button>
              ))}
            </div>
          )}

          {/* Prompt Card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
                {currentPrompt.domain} · {currentPrompt.sourceNote}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] break-words">
                {currentPrompt.title}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed break-words">
                {currentPrompt.brief}
              </p>
            </div>

            {/* Fixture / Evidence Block */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                Input Fixture / Evidence
              </div>
              <pre className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-mono overflow-x-auto text-[var(--foreground)]">
                {currentPrompt.fixtureOrEvidence}
              </pre>
            </div>

            {/* Candidate Cold Attempt Scratchpad */}
            <div className="space-y-1.5">
              <label
                htmlFor={`mock-scratch-${currentPrompt.id}`}
                className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block"
              >
                Your Cold Attempt / Scratchpad
              </label>
              <textarea
                id={`mock-scratch-${currentPrompt.id}`}
                rows={6}
                value={scratchpad[currentPrompt.id] || ""}
                onChange={(e) =>
                  setScratchpad((prev) => ({ ...prev, [currentPrompt.id]: e.target.value }))
                }
                placeholder="Write your SQL, Python/PySpark, diagnostic query, or sizing math here before revealing expectations..."
                className="w-full rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-3 text-xs font-mono text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            {/* Expected Result Disclosure */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  setShowGoal((prev) => ({ ...prev, [currentPrompt.id]: !prev[currentPrompt.id] }))
                }
                aria-expanded={Boolean(showGoal[currentPrompt.id])}
                className="px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] cursor-pointer"
              >
                {showGoal[currentPrompt.id] ? "Hide Expected Result" : "Compare Expected Result"}
              </button>

              {showGoal[currentPrompt.id] && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-[var(--foreground)] leading-relaxed">
                  <strong>Expected outcome: </strong>
                  {currentPrompt.expectedOrGoal}
                </div>
              )}
            </div>

            {/* Progressive Interviewer Follow-Ups */}
            <div className="space-y-2.5 pt-3 border-t border-[var(--border)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-500" aria-hidden="true" />
                  <span>Interviewer Follow-Ups ({revealedCount}/{currentPrompt.followUps.length})</span>
                </span>
                {revealedCount < currentPrompt.followUps.length && (
                  <button
                    type="button"
                    onClick={() => revealNextFollowUp(currentPrompt.id, currentPrompt.followUps.length)}
                    className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Reveal Next Follow-Up →
                  </button>
                )}
              </div>

              {currentPrompt.followUps.slice(0, revealedCount).map((fu, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] space-y-1.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-blue-700 text-white text-[10px] font-bold">
                      {fu.level}
                    </span>
                    <span className="font-bold text-[var(--foreground)]">{fu.title}</span>
                  </div>
                  <p className="text-[var(--foreground)] font-medium">{fu.prompt}</p>
                  <details className="pt-1">
                    <summary className="cursor-pointer text-blue-600 dark:text-blue-400 font-semibold">
                      Reveal strong candidate answer
                    </summary>
                    <p className="mt-1.5 text-[var(--muted-foreground)] leading-relaxed">
                      {fu.modelAnswer}
                    </p>
                  </details>
                </div>
              ))}
            </div>

            {/* Observable Decision Scoring Rubric */}
            <div className="space-y-2 pt-3 border-t border-[var(--border)]">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-1.5">
                <AlertTriangle size={13} className="text-blue-500" aria-hidden="true" />
                <span>Score Your Observable Decisions</span>
              </div>
              <div className="space-y-1.5">
                {currentPrompt.criteria.map((c) => {
                  const checked = Boolean(checkedCriteria[c.id]);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCriterion(c.id)}
                      aria-pressed={checked}
                      className={cn(
                        "w-full text-left p-2.5 rounded-xl border text-xs flex items-start gap-2.5 transition-colors cursor-pointer",
                        checked
                          ? "bg-emerald-500/10 border-emerald-500/35 text-[var(--foreground)]"
                          : "bg-[var(--surface-2)] border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      )}
                    >
                      {checked ? (
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle size={15} className="shrink-0 mt-0.5 opacity-60" />
                      )}
                      <span className="flex-1 break-words">
                        <strong className="uppercase text-[10px] mr-1.5">[{c.level}]</strong>
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
