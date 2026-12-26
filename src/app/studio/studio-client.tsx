"use client";

import React, { useState, useEffect, useRef } from "react";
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
  AlertTriangle,
  Cloud,
  CloudOff,
} from "lucide-react";
import { toast } from "sonner";
import { getLastTopic, getStoredExperienceTier, hasRealUserProgress } from "@/lib/user-progress";
import {
  loadUnifiedBookmarks,
  saveUnifiedBookmarks,
  removeUnifiedBookmark,
  WORKSPACE_STORAGE_KEYS,
} from "@/lib/bookmarks";
import { useUserStore } from "@/store/useUserStore";
import { PersonalMasteryRadar } from "@/components/studio/personal-mastery-radar";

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
const WHITEBOARD_MASTERED_KEY = "mde_whiteboard_mastered_v1";
const BOOKMARK_RESOLVE_CHUNK_SIZE = 50;

async function resolveBookmarksInChunks(
  ids: string[]
): Promise<{
  items: Array<{ id: string; title: string; type: string; href: string }>;
  hadError: boolean;
}> {
  if (ids.length === 0) return { items: [], hadError: false };
  const allResolved: Array<{ id: string; title: string; type: string; href: string }> = [];
  let hadError = false;

  for (let i = 0; i < ids.length; i += BOOKMARK_RESOLVE_CHUNK_SIZE) {
    const chunk = ids.slice(i, i + BOOKMARK_RESOLVE_CHUNK_SIZE);
    try {
      const res = await fetch("/api/bookmarks/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: chunk }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data?.success && Array.isArray(data.items)) {
        allResolved.push(...data.items);
      } else {
        throw new Error("Invalid response");
      }
    } catch {
      hadError = true;
      allResolved.push(
        ...chunk.map((id) => ({
          id,
          title: `Saved Item (${id})`,
          type: "saved",
          href: `/search-topics?q=${encodeURIComponent(id)}`,
        }))
      );
    }
  }

  return { items: allResolved, hadError };
}

export function StudioClient() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const {
    cloudSyncEnabled,
    setCloudSyncEnabled,
    lastSyncError,
    setBookmarks: setStoreBookmarks,
    recordReviewedCard,
    deleteCloudProgress,
    resetProgress: resetStoreProgress,
  } = useUserStore();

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
  const [bookmarkResolveError, setBookmarkResolveError] = useState<string | null>(null);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>([]);
  const [notes, setNotes] = useState<string>("");
  const [notesSavedAt, setNotesSavedAt] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    try {
      // Single canonical bookmark list merging all module keys (MDE-22, MDE-24)
      const bmList = loadUnifiedBookmarks();
      setStoreBookmarks(bmList);

      const savedData = localStorage.getItem("dataprep_userdata");
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        if (parsedData && typeof parsedData === "object") {
          setUserData({
            streak: typeof parsedData.streak === "number" ? parsedData.streak : 0,
            xp: typeof parsedData.xp === "number" ? parsedData.xp : 0,
            reviewedCount: typeof parsedData.reviewedCount === "number" ? parsedData.reviewedCount : 0,
            lastActive: typeof parsedData.lastActive === "string" ? parsedData.lastActive : new Date().toISOString(),
            bookmarks: bmList,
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
        // Immediately show local IDs while server titles resolve in chunks of 50 (MDE-23)
        setBookmarkedItems(
          bmList.map((id) => ({
            id,
            title: `Saved Item (${id})`,
            type: "saved",
            href: `/search-topics?q=${encodeURIComponent(id)}`,
          }))
        );
        resolveBookmarksInChunks(bmList).then(({ items, hadError }) => {
          if (cancelled) return;
          setBookmarkedItems(items);
          setBookmarkResolveError(
            hadError ? "Some bookmark titles could not be resolved right now. Your saved IDs remain intact." : null
          );
        });
      }
    } catch {
      // ignore local storage errors
    }
    return () => {
      cancelled = true;
    };
  }, [setStoreBookmarks]);

  const saveNotes = (value: string) => {
    setNotes(value);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, value);
      setNotesSavedAt(new Date().toLocaleTimeString());
    } catch {
      // ignore
    }
  };

  // Atomically mark reviewed, credit reviewedCount + XP + streak, and persist (MDE-29, MDE-65)
  const dismissReviewItem = (id: string) => {
    const nextQueue = reviewQueue.filter((item) => item.id !== id);
    const today = new Date().toISOString().slice(0, 10);
    const lastDay = userData.lastActive ? userData.lastActive.slice(0, 10) : "";
    const nextStreak = userData.streak === 0 ? 1 : lastDay === today ? userData.streak : userData.streak + 1;
    const nextUserData: StudioUserData = {
      ...userData,
      reviewedCount: userData.reviewedCount + 1,
      xp: userData.xp + 25,
      streak: nextStreak,
      lastActive: new Date().toISOString(),
    };
    setReviewQueue(nextQueue);
    setUserData(nextUserData);
    recordReviewedCard(25);
    try {
      localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(nextQueue));
      localStorage.setItem("dataprep_userdata", JSON.stringify(nextUserData));
      toast.success("Marked reviewed (+25 XP)");
    } catch {}
  };

  // Single canonical bookmark deletion so removing one never overwrites from a stale array (MDE-22)
  const removeBookmark = (id: string) => {
    const nextBm = removeUnifiedBookmark(id);
    const nextUserData = { ...userData, bookmarks: nextBm };
    setUserData(nextUserData);
    setStoreBookmarks(nextBm);
    setBookmarkedItems((prev) => prev.filter((i) => i.id !== id));
    try {
      localStorage.setItem("dataprep_userdata", JSON.stringify(nextUserData));
      toast.info("Bookmark removed");
    } catch {}
  };

  const exportBackupJSON = () => {
    const canonicalBookmarks = loadUnifiedBookmarks();
    let whiteboardMastered: string[] = [];
    try {
      const rawWb = localStorage.getItem(WHITEBOARD_MASTERED_KEY) || localStorage.getItem("whiteboard_mastered");
      if (rawWb) {
        const parsed = JSON.parse(rawWb);
        if (Array.isArray(parsed)) whiteboardMastered = parsed.filter((x): x is string => typeof x === "string");
      }
    } catch {}

    const backup = {
      schemaVersion: 2,
      version: "2.2",
      exportDate: new Date().toISOString(),
      userData: { ...userData, bookmarks: canonicalBookmarks },
      bookmarks: canonicalBookmarks,
      notes,
      reviewQueue,
      whiteboardMastered,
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
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.bookmarks)) {
          throw new Error("Invalid backup schema: missing bookmarks array");
        }
        const safeBookmarks = parsed.bookmarks
          .filter((x: unknown): x is string => typeof x === "string" && x.trim().length > 0 && x.length <= 120)
          .map((x: string) => x.trim());
        const safeNotes = typeof parsed.notes === "string" ? parsed.notes : notes;
        const safeQueue: ReviewQueueItem[] = Array.isArray(parsed.reviewQueue)
          ? parsed.reviewQueue.filter(
              (item: any): item is ReviewQueueItem =>
                item && typeof item.id === "string" && typeof item.title === "string" && typeof item.href === "string"
            )
          : reviewQueue;
        const safeUserData: StudioUserData = {
          streak: typeof parsed.userData?.streak === "number" && parsed.userData.streak >= 0 ? parsed.userData.streak : 0,
          xp: typeof parsed.userData?.xp === "number" && parsed.userData.xp >= 0 ? parsed.userData.xp : 0,
          reviewedCount:
            typeof parsed.userData?.reviewedCount === "number" && parsed.userData.reviewedCount >= 0
              ? parsed.userData.reviewedCount
              : 0,
          lastActive:
            typeof parsed.userData?.lastActive === "string" ? parsed.userData.lastActive : new Date().toISOString(),
          bookmarks: safeBookmarks,
        };

        // Atomic write after validation passes (MDE-28)
        const savedBm = saveUnifiedBookmarks(safeBookmarks);
        localStorage.setItem("dataprep_userdata", JSON.stringify(safeUserData));
        localStorage.setItem(NOTES_STORAGE_KEY, safeNotes);
        localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(safeQueue));
        if (Array.isArray(parsed.whiteboardMastered)) {
          const safeWb = parsed.whiteboardMastered.filter((x: unknown): x is string => typeof x === "string");
          localStorage.setItem(WHITEBOARD_MASTERED_KEY, JSON.stringify(safeWb));
        }

        setUserData(safeUserData);
        setStoreBookmarks(savedBm);
        setNotes(safeNotes);
        setReviewQueue(safeQueue);
        resolveBookmarksInChunks(savedBm).then(({ items, hadError }) => {
          setBookmarkedItems(items);
          setBookmarkResolveError(
            hadError ? "Some imported bookmark titles could not be resolved right now." : null
          );
        });
        toast.success(`Studio backup imported (${savedBm.length} bookmarks, ${safeQueue.length} queued)!`);
      } catch {
        toast.error("Failed to import backup: invalid JSON schema");
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const resetAllProgress = async () => {
    if (confirm("Are you sure you want to reset all bookmarks, notes, review queue, whiteboard mastery, and progress?")) {
      for (const key of WORKSPACE_STORAGE_KEYS) {
        try {
          localStorage.removeItem(key);
        } catch {}
      }
      resetStoreProgress();
      if (cloudSyncEnabled) {
        await deleteCloudProgress();
      }
      setUserData({
        streak: 0,
        xp: 0,
        bookmarks: [],
        reviewedCount: 0,
        lastActive: new Date().toISOString(),
      });
      setBookmarkedItems([]);
      setBookmarkResolveError(null);
      setReviewQueue([]);
      setNotes("");
      toast.info("All Studio workspace data reset to clean defaults.");
    }
  };

  const hasProgress = mounted && hasRealUserProgress();
  const lastTopic = getLastTopic(mounted ? getStoredExperienceTier() : "associate");

  return (
    <div className="space-y-5 pb-16 w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none mx-auto px-2 sm:px-4 2xl:px-6">
      {/* Mineral Hero Header & Ordered Local Anchor Tabs */}
      <header className="mineral-surface rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
            My Studio
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
            Personal study workspace stored locally in your browser.
          </p>
        </div>

        <nav aria-label="Studio sections" className="mineral-well rounded-xl p-1.5 flex flex-wrap items-center gap-1.5 text-xs shrink-0">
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
              className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-[var(--border)] font-medium text-[var(--foreground)] whitespace-nowrap shrink-0 transition-colors"
            >
              {tab.label}
            </a>
          ))}
        </nav>
      </header>

      {/* 1. RESUME */}
      <section id="resume" aria-labelledby="studio-resume-heading" className="mineral-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-1 min-w-0">
            <h2 id="studio-resume-heading" className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <Play size={14} className="text-blue-500 shrink-0" aria-hidden="true" />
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{hasProgress ? "Resume Lesson" : "Start Recommended Exercise"}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <Link prefetch={false}
              href="/qa-prep?mode=mock"
              className="mineral-well inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--foreground)] whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Mock Interview</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Personal Topic Mastery Radar (live from localStorage checklists across 16 hubs) */}
      <section aria-label="Personal topic mastery radar">
        <PersonalMasteryRadar />
      </section>

      {/* 2. REVIEW QUEUE */}
      <section id="review" aria-labelledby="studio-review-heading" className="mineral-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="studio-review-heading" className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <Clock size={14} className="text-amber-500 shrink-0" aria-hidden="true" />
            <span>2. Review Queue ({reviewQueue.length})</span>
          </h2>
          <Link prefetch={false} href="/qa-prep?mode=spaced" className="text-xs font-semibold text-blue-600 dark:text-blue-400 e-ink:text-[#111111] hover:underline whitespace-nowrap shrink-0">
            Open Active Recall →
          </Link>
        </div>

        {reviewQueue.length === 0 ? (
          <div className="mineral-well p-4 rounded-xl text-xs text-[var(--muted-foreground)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>Missed questions from Study Mode and Mock Interviews appear here with a targeted retry exercise.</span>
            <Link prefetch={false}
              href="/qa-prep?mode=mock"
              className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400 e-ink:text-[#111111] hover:underline shrink-0"
            >
              Try a mock round →
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {reviewQueue.map((item) => (
              <div
                key={item.id}
                className="mineral-well flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <Link prefetch={false} href={item.href} className="font-semibold text-[var(--foreground)] hover:text-blue-500 [overflow-wrap:anywhere]">
                    {item.title}
                  </Link>
                  {item.reason && (
                    <p className="text-[11px] text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{item.reason}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.retryHref && (
                    <Link prefetch={false}
                      href={item.retryHref}
                      className="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white text-[11px] font-semibold whitespace-nowrap shrink-0"
                    >
                      Retry Targeted Problem
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => dismissReviewItem(item.id)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--surface-3)] hover:bg-emerald-700 hover:text-white e-ink:hover:bg-[#111111] e-ink:hover:text-white text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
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
      <section id="bookmarks" aria-labelledby="studio-bookmarks-heading" className="mineral-card rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="studio-bookmarks-heading" className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <Bookmark size={14} className="text-amber-500 shrink-0" aria-hidden="true" />
            <span>3. Bookmarks ({bookmarkedItems.length})</span>
          </h2>
        </div>

        {bookmarkResolveError && (
          <div role="alert" className="mineral-well p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 e-ink:!bg-[#eeebe3] e-ink:!border-[#111111] e-ink:!text-[#111111] text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" aria-hidden="true" />
            <span>{bookmarkResolveError}</span>
          </div>
        )}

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
                className="mineral-well flex items-center justify-between p-2.5 rounded-xl hover:border-blue-500/40 text-xs transition-all group"
              >
                <Link prefetch={false}
                  href={item.href}
                  className="flex items-center gap-2 min-w-0 pr-2 flex-1 hover:text-blue-500 transition-colors"
                >
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-400 e-ink:bg-transparent e-ink:text-[#111111] e-ink:border e-ink:border-[#111111] uppercase shrink-0">
                    {item.type}
                  </span>
                  <span className="font-semibold text-[var(--foreground)] group-hover:text-blue-500 transition-colors [overflow-wrap:anywhere]">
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
      <section id="notes" aria-labelledby="studio-notes-heading" className="mineral-card rounded-2xl p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="studio-notes-heading" className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <FileText size={14} className="text-cyan-500 shrink-0" aria-hidden="true" />
            <span>4. Notes</span>
          </h2>
          {notesSavedAt && (
            <span className="text-[11px] font-mono text-[var(--muted-foreground)]">Saved at {notesSavedAt}</span>
          )}
        </div>
        <textarea
          value={notes}
          onChange={(e) => saveNotes(e.target.value)}
          rows={5}
          placeholder="Capture edge cases, SQL patterns, broadcast sizing math, or questions to revisit before your interview..."
          aria-label="Personal study notes"
          className="mineral-well w-full rounded-xl p-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
      </section>

      {/* 5. PROGRESS & BACKUP */}
      <section id="progress" aria-labelledby="studio-progress-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="studio-progress-heading" className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
            <User size={14} className="text-indigo-500 shrink-0" aria-hidden="true" />
            <span>5. Progress &amp; Local Backup</span>
          </h2>
          <button
            type="button"
            onClick={exportBackupJSON}
            className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 e-ink:bg-[#111111] e-ink:text-white text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={13} aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <div className="mineral-well p-3.5 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Daily Streak</span>
              <Flame size={15} className="text-orange-400" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{userData.streak} Days</div>
          </div>

          <div className="mineral-well p-3.5 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Study XP</span>
              <Zap size={15} className="text-blue-500" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{userData.xp} XP</div>
          </div>

          <div className="mineral-well p-3.5 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Reviewed Items</span>
              <CheckCircle2 size={15} className="text-emerald-500" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{userData.reviewedCount}</div>
          </div>

          <div className="mineral-well p-3.5 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="text-[11px] font-medium">Bookmarks</span>
              <Award size={15} className="text-amber-500" aria-hidden="true" />
            </div>
            <div className="text-lg font-bold text-[var(--foreground)] font-mono">{bookmarkedItems.length}</div>
          </div>
        </div>

        <div className="mineral-card p-4 rounded-2xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-2 min-w-0">
              <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="[overflow-wrap:anywhere]">
                {cloudSyncEnabled
                  ? "Optional cloud sync is ON: bookmarks, XP, and last topic sync with a 30-day TTL using a pseudonymous ID."
                  : "Local-only mode: all bookmarks, notes, and progress stay strictly on this device unless you enable cloud sync."}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !cloudSyncEnabled;
                  setCloudSyncEnabled(next);
                  toast.info(next ? "Optional cloud sync enabled." : "Switched to local-only mode.");
                }}
                aria-pressed={cloudSyncEnabled}
                className="mineral-well inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-semibold text-[var(--foreground)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
              >
                {cloudSyncEnabled ? <Cloud size={13} aria-hidden="true" /> : <CloudOff size={13} aria-hidden="true" />}
                <span>{cloudSyncEnabled ? "Cloud Sync: On" : "Cloud Sync: Off"}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={importBackupJSON}
                aria-label="Import Studio backup JSON file"
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mineral-well inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-semibold text-[var(--foreground)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
              >
                <Upload size={13} aria-hidden="true" />
                <span>Import Backup</span>
              </button>

              <button
                type="button"
                onClick={resetAllProgress}
                className="py-1.5 px-3 rounded-xl bg-amber-700 hover:bg-amber-800 e-ink:bg-[#111111] e-ink:text-white text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset Local Data</span>
              </button>
            </div>
          </div>

          {lastSyncError && (
            <p role="alert" className="text-xs text-amber-700 dark:text-amber-300">
              {lastSyncError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default StudioClient;
