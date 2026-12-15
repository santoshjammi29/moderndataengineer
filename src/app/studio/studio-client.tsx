"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Flame,
  Zap,
  Bookmark,
  Award,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Clock,
  FileText,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import { getLastTopic, getStoredExperienceTier, hasRealUserProgress } from "@/lib/user-progress";

interface StudioUserData {
  streak: number;
  xp: number;
  bookmarks: string[];
  reviewedCount: number;
  lastActive: string;
}

interface ReviewQueueItem {
  id: string;
  title: string;
  reason?: string;
  href: string;
  retryHref?: string;
}

const NOTES_STORAGE_KEY = "mde_studio_notes_v1";
const REVIEW_QUEUE_KEY = "mde_review_queue_v1";

export function StudioClient() {
  const [userData, setUserData] = useState<StudioUserData>({
    streak: 0,
    xp: 0,
    bookmarks: [],
    reviewedCount: 0,
    lastActive: new Date().toISOString(),
  });
  const [bookmarkedItems, setBookmarkedItems] = useState<
    Array<{ id: string; title: string; type: string; href: string }>
  >([]);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>([]);
  const [notes, setNotes] = useState<string>("");
  const [notesSavedAt, setNotesSavedAt] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      let bmList: string[] = [];
      const savedBm = localStorage.getItem("dataprep_bookmarks");
      if (savedBm) {
        const parsed = JSON.parse(savedBm);
        if (Array.isArray(parsed)) {
          bmList = parsed.filter((x): x is string => typeof x === "string");
        }
      }

      const savedData = localStorage.getItem("dataprep_userdata");
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        if (parsedData && typeof parsedData === "object") {
          setUserData({
            ...parsedData,
            bookmarks: Array.isArray(parsedData.bookmarks) ? parsedData.bookmarks : bmList,
          });
        }
      } else {
        setUserData((prev) => ({ ...prev, bookmarks: bmList }));
      }

      const savedNotes = localStorage.getItem(NOTES_STORAGE_KEY);
      if (typeof savedNotes === "string") setNotes(savedNotes);

      const savedQueue = localStorage.getItem(REVIEW_QUEUE_KEY);
      if (savedQueue) {
        const parsedQueue = JSON.parse(savedQueue);
        if (Array.isArray(parsedQueue)) setReviewQueue(parsedQueue);
      }

      if (bmList.length > 0) {
        fetch("/api/bookmarks/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: bmList }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.success && Array.isArray(data.items)) {
              setBookmarkedItems(data.items);
            }
          })
          .catch(() => {
            setBookmarkedItems(
              bmList.map((id) => ({
                id,
                title: `Saved Item (${id})`,
                type: "saved",
                href: "/studio",
              }))
            );
          });
      }
    } catch {
      // ignore local storage errors
    }
  }, []);

  const saveNotes = (value: string) => {
    setNotes(value);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, value);
      setNotesSavedAt(new Date().toLocaleTimeString());
    } catch {
      // ignore
    }
  };

  const dismissReviewItem = (id: string) => {
    const next = reviewQueue.filter((item) => item.id !== id);
    setReviewQueue(next);
    try {
      localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(next));
      toast.success("Marked reviewed");
    } catch {}
  };

  const removeBookmark = (id: string) => {
    const nextBm = userData.bookmarks.filter((b) => b !== id);
    const nextUserData = { ...userData, bookmarks: nextBm };
    setUserData(nextUserData);
    setBookmarkedItems((prev) => prev.filter((i) => i.id !== id));
    try {
      localStorage.setItem("dataprep_bookmarks", JSON.stringify(nextBm));
      localStorage.setItem("dataprep_userdata", JSON.stringify(nextUserData));
      toast.info("Bookmark removed");
    } catch {}
  };

  const exportBackupJSON = () => {
    const backup = {
      version: "2.1",
      exportDate: new Date().toISOString(),
      userData,
      bookmarks: userData.bookmarks,
      notes,
      reviewQueue,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `modern-data-engineer-studio-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Studio backup exported!");
  };

  const importBackupJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        if (!parsed.bookmarks || !Array.isArray(parsed.bookmarks)) {
          throw new Error("Invalid backup schema");
        }
        localStorage.setItem("dataprep_bookmarks", JSON.stringify(parsed.bookmarks));
        if (parsed.userData) {
          localStorage.setItem("dataprep_userdata", JSON.stringify(parsed.userData));
          setUserData(parsed.userData);
        }
        if (typeof parsed.notes === "string") {
          localStorage.setItem(NOTES_STORAGE_KEY, parsed.notes);
          setNotes(parsed.notes);
        }
        if (Array.isArray(parsed.reviewQueue)) {
          localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(parsed.reviewQueue));
          setReviewQueue(parsed.reviewQueue);
        }
        toast.success("Studio backup imported!");
      } catch {
        toast.error("Failed to import backup: invalid JSON schema");
      }
    };
    reader.readAsText(file);
  };

  const resetAllProgress = () => {
    if (confirm("Are you sure you want to reset all bookmarks, notes, review queue, and progress?")) {
      localStorage.removeItem("dataprep_bookmarks");
      localStorage.removeItem("dataprep_userdata");
      localStorage.removeItem(NOTES_STORAGE_KEY);
      localStorage.removeItem(REVIEW_QUEUE_KEY);
      setUserData({
        streak: 0,
        xp: 0,
        bookmarks: [],
        reviewedCount: 0,
        lastActive: new Date().toISOString(),
      });
      setBookmarkedItems([]);
      setReviewQueue([]);
      setNotes("");
      toast.info("All local Studio data reset.");
    }
  };

  const hasProgress = mounted && hasRealUserProgress();
  const lastTopic = getLastTopic(mounted ? getStoredExperienceTier() : "associate");

  return (
    <div className="space-y-5 pb-16 w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6">
      {/* Compact Header & Ordered Local Anchor Tabs */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)]">
            My Studio
          </h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Personal study workspace stored locally in your browser.
          </p>
        </div>

        <nav aria-label="Studio sections" className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { label: "Resume", href: "#resume" },
            { label: `Review queue (${reviewQueue.length})`, href: "#review" },
            { label: `Bookmarks (${bookmarkedItems.length})`, href: "#bookmarks" },
            { label: "Notes", href: "#notes" },
            { label: "Progress", href: "#progress" },
          ].map((tab) => (
            <a
              key={tab.href}
              href={tab.href}
              className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] font-medium text-[var(--foreground)] transition-colors"
            >
              {tab.label}
            </a>
          ))}
        </nav>
      </div>

      {/* 1. RESUME */}
      <section id="resume" aria-labelledby="studio-resume-heading" className="rounded-xl bg-[var(--surface-1)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-1 min-w-0">
            <h2 id="studio-resume-heading" className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
              <Play size={14} className="text-blue-500" aria-hidden="true" />
              <span>1. Resume</span>
            </h2>
            {hasProgress ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                Continue <strong className="text-[var(--foreground)]">{lastTopic.title}</strong> ({lastTopic.category}).
              </p>
            ) : (
              <p className="text-xs text-[var(--muted-foreground)]">
                No active lesson saved yet. Start with the CDC deduplication sequence or jump into a timed mock interview.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link prefetch={false}
              href={hasProgress ? lastTopic.href : "/code-practice?db=pyspark&id=pyspark-recipe-dedup-timestamp&mode=practice"}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
            >
              <span>{hasProgress ? "Resume Lesson" : "Start Recommended Exercise"}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <Link prefetch={false}
              href="/qa-prep?mode=mock"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] transition-colors"
            >
              <span>Mock Interview</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. REVIEW QUEUE */}
      <section id="review" aria-labelledby="studio-review-heading" className="rounded-xl bg-[var(--surface-1)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="studio-review-heading" className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
            <Clock size={14} className="text-amber-500" aria-hidden="true" />
            <span>2. Review Queue ({reviewQueue.length})</span>
          </h2>
          <Link prefetch={false} href="/qa-prep?mode=spaced" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
            Open Active Recall →
          </Link>
        </div>

        {reviewQueue.length === 0 ? (
          <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>Missed questions from Study Mode and Mock Interviews appear here with a targeted retry exercise.</span>
            <Link prefetch={false}
              href="/qa-prep?mode=mock"
              className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 hover:underline shrink-0"
            >
              Try a mock round →
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {reviewQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <Link prefetch={false} href={item.href} className="font-semibold text-[var(--foreground)] hover:text-blue-500 break-words">
                    {item.title}
                  </Link>
                  {item.reason && (
                    <p className="text-[11px] text-[var(--muted-foreground)] break-words">{item.reason}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.retryHref && (
                    <Link prefetch={false}
                      href={item.retryHref}
                      className="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-semibold"
                    >
                      Retry Targeted Problem
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => dismissReviewItem(item.id)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--surface-3)] hover:bg-emerald-700 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Mark Reviewed
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. BOOKMARKS */}
      <section id="bookmarks" aria-labelledby="studio-bookmarks-heading" className="rounded-xl bg-[var(--surface-1)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="studio-bookmarks-heading" className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
            <Bookmark size={14} className="text-amber-500" aria-hidden="true" />
            <span>3. Bookmarks ({bookmarkedItems.length})</span>
          </h2>
        </div>

        {bookmarkedItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--muted-foreground)] space-y-1">
            <p>No bookmarks saved yet.</p>
            <p>Save any concept, coding problem, incident runbook, or architecture scenario to revisit it here.</p>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {bookmarkedItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] hover:border-blue-500/40 text-xs transition-all group"
              >
                <Link prefetch={false}
                  href={item.href}
                  className="flex items-center gap-2 min-w-0 pr-2 flex-1 hover:text-blue-500 transition-colors"
                >
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 uppercase shrink-0">
                    {item.type}
                  </span>
                  <span className="font-semibold text-[var(--foreground)] group-hover:text-blue-500 transition-colors break-words">
                    {item.title}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => removeBookmark(item.id)}
                  className="p-1 rounded-md text-[var(--muted-foreground)] hover:text-amber-500 hover:bg-amber-500/10 transition-colors shrink-0 cursor-pointer"
                  aria-label={`Remove bookmark ${item.title}`}
                  title="Remove Bookmark"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. NOTES */}
      <section id="notes" aria-labelledby="studio-notes-heading" className="rounded-xl bg-[var(--surface-1)] border border-[var(--border)] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="studio-notes-heading" className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
            <FileText size={14} className="text-cyan-500" aria-hidden="true" />
            <span>4. Notes</span>
          </h2>
          {notesSavedAt && (
            <span className="text-[10px] font-mono text-[var(--muted-foreground)]">Saved at {notesSavedAt}</span>
          )}
        </div>
        <textarea
          value={notes}
          onChange={(e) => saveNotes(e.target.value)}
          rows={5}
          placeholder="Capture edge cases, SQL patterns, broadcast sizing math, or questions to revisit before your interview..."
          aria-label="Personal study notes"
          className="w-full rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
      </section>

      {/* 5. PROGRESS & BACKUP */}
      <section id="progress" aria-labelledby="studio-progress-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="studio-progress-heading" className="text-sm font-bold text-[var(--foreground)] flex items-center gap-2">
            <User size={14} className="text-indigo-500" aria-hidden="true" />
            <span>5. Progress &amp; Local Backup</span>
          </h2>
          <button
            type="button"
            onClick={exportBackupJSON}
            className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={13} aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <div className="p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Daily Streak</span>
              <Flame size={15} className="text-orange-400" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{userData.streak} Days</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Study XP</span>
              <Zap size={15} className="text-blue-500" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{userData.xp} XP</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Reviewed Items</span>
              <CheckCircle2 size={15} className="text-emerald-500" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{userData.reviewedCount}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Bookmarks</span>
              <Award size={15} className="text-amber-500" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{bookmarkedItems.length}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-500 shrink-0" aria-hidden="true" />
            <span>Offline-first local persistence. Export or import your Studio JSON anytime.</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="cursor-pointer">
              <input type="file" accept=".json" onChange={importBackupJSON} className="hidden" />
              <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors">
                <Upload size={13} aria-hidden="true" />
                <span>Import Backup</span>
              </span>
            </label>

            <button
              type="button"
              onClick={resetAllProgress}
              className="py-1.5 px-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Reset Local Data</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default StudioClient;
