/**
 * Canonical bookmark storage & legacy key consolidation (MDE-22, MDE-24, MDE-28).
 * Merges all historical module-specific bookmark keys into `dataprep_bookmarks`
 * so Studio, Q&A, Architecture, Code Practice, Search, and Backups stay in sync.
 */

export const CANONICAL_BOOKMARKS_KEY = "dataprep_bookmarks";

export const LEGACY_BOOKMARK_KEYS = [
  "fabric_arch_bookmarks_v1",
  "fabric_python_bookmarks_v1",
  "code_practice_bookmarks",
  "search_topics_bookmarks",
] as const;

export const WORKSPACE_STORAGE_KEYS = [
  CANONICAL_BOOKMARKS_KEY,
  ...LEGACY_BOOKMARK_KEYS,
  "dataprep_userdata",
  "dataprep_last_topic",
  "dataprep_experience_tier",
  "dataprep_user_store_v1",
  "mde_studio_notes_v1",
  "mde_review_queue_v1",
  "mde_whiteboard_mastered_v1",
  "whiteboard_mastered",
  "whiteboard_bookmarks",
] as const;

function readStringArray(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .map((x) => (typeof x === "string" ? x.trim() : ""))
        .filter((x) => x.length > 0 && x.length <= 120);
    }
  } catch {
    // ignore corrupted key
  }
  return [];
}

/**
 * Reads and merges all bookmarks from the canonical key and every legacy module key.
 * Deduplicates while preserving order and persists back to the canonical key.
 */
export function loadUnifiedBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  const merged: string[] = [];
  const seen = new Set<string>();

  const addAll = (list: string[]) => {
    for (const id of list) {
      if (!seen.has(id)) {
        seen.add(id);
        merged.push(id);
      }
    }
  };

  addAll(readStringArray(CANONICAL_BOOKMARKS_KEY));

  // Also merge from legacy userData.bookmarks if present
  try {
    const rawUser = localStorage.getItem("dataprep_userdata");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed && Array.isArray(parsed.bookmarks)) {
        addAll(parsed.bookmarks.filter((x: unknown): x is string => typeof x === "string" && x.trim().length > 0));
      }
    }
  } catch {
    // ignore
  }

  let migratedFromLegacy = false;
  for (const legacyKey of LEGACY_BOOKMARK_KEYS) {
    const legacyItems = readStringArray(legacyKey);
    if (legacyItems.length > 0) {
      migratedFromLegacy = true;
      addAll(legacyItems);
    }
  }

  if (migratedFromLegacy) {
    saveUnifiedBookmarks(merged);
  }

  return merged;
}

/**
 * Persists the canonical bookmark list and clears stale legacy duplicate keys
 * so a deletion in Studio cannot be resurrected by an older module array.
 */
export function saveUnifiedBookmarks(ids: string[]): string[] {
  const unique = Array.from(
    new Set(ids.map((x) => x.trim()).filter((x) => x.length > 0 && x.length <= 120))
  );
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CANONICAL_BOOKMARKS_KEY, JSON.stringify(unique));
      for (const legacyKey of LEGACY_BOOKMARK_KEYS) {
        if (localStorage.getItem(legacyKey) !== null) {
          localStorage.removeItem(legacyKey);
        }
      }
    } catch {
      // ignore quota/storage errors
    }
  }
  return unique;
}

export function toggleUnifiedBookmark(id: string): { bookmarks: string[]; added: boolean } {
  const trimmed = id.trim();
  const current = loadUnifiedBookmarks();
  const exists = current.includes(trimmed);
  const next = exists ? current.filter((b) => b !== trimmed) : [...current, trimmed];
  const saved = saveUnifiedBookmarks(next);
  return { bookmarks: saved, added: !exists };
}

export function removeUnifiedBookmark(id: string): string[] {
  const trimmed = id.trim();
  const current = loadUnifiedBookmarks();
  return saveUnifiedBookmarks(current.filter((b) => b !== trimmed));
}
