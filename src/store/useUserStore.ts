import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ExperienceTier, LastTopicData, EXPERIENCE_TIERS } from "@/types/progress";

export interface UserData {
  xp: number;
  reviewedCount: number;
  lastActive: string;
}

export interface UserStoreState {
  isInitialized: boolean;
  experienceTier: ExperienceTier;
  bookmarks: string[];
  lastTopic: LastTopicData;
  userData: UserData;
  decisionLedger: Record<string, string>; // decisionPointId -> optionId
  diagnosticScore: number | null;
  cloudSyncEnabled: boolean;
  lastSyncError: string | null;

  // Actions
  setExperienceTier: (tier: ExperienceTier) => void;
  setCloudSyncEnabled: (enabled: boolean) => void;
  toggleBookmark: (id: string) => boolean;
  isBookmarked: (id: string) => boolean;
  setBookmarks: (bookmarks: string[]) => void;
  recordLastTopic: (topic: { title: string; href: string; category?: string; progress?: number }) => void;
  recordReviewedCard: (xpGain?: number) => void;
  recordDecision: (decisionId: string, choiceId: string) => void;
  setDiagnosticScore: (score: number, recommendedTier?: ExperienceTier) => void;
  deleteCloudProgress: () => Promise<boolean>;
  resetProgress: () => void;
}

const DEFAULT_TIER: ExperienceTier = "associate";

const DEFAULT_STARTING = EXPERIENCE_TIERS[DEFAULT_TIER].startingPath;

const DEFAULT_TOPIC: LastTopicData = {
  title: DEFAULT_STARTING.title,
  href: DEFAULT_STARTING.href,
  category: DEFAULT_STARTING.module,
  progress: 15,
};

// Defensive helper to read legacy localStorage items on initial migration
function getInitialLegacyData(): Partial<UserStoreState> {
  if (typeof window === "undefined") return {};

  try {
    const legacyTier = localStorage.getItem("dataprep_experience_tier") as ExperienceTier | null;
    const legacyBmRaw = localStorage.getItem("dataprep_bookmarks");
    let legacyBookmarks: string[] = [];
    if (legacyBmRaw) {
      try {
        const parsed = JSON.parse(legacyBmRaw);
        if (Array.isArray(parsed)) {
          legacyBookmarks = parsed.filter((x): x is string => typeof x === "string");
        }
      } catch {}
    }

    const legacyTopicRaw = localStorage.getItem("dataprep_last_topic");
    let legacyTopic: LastTopicData | undefined;
    if (legacyTopicRaw) {
      try {
        const parsed = JSON.parse(legacyTopicRaw);
        if (parsed && typeof parsed.title === "string" && typeof parsed.href === "string") {
          legacyTopic = {
            title: parsed.title,
            href: parsed.href,
            category: parsed.category || "Active Session",
            progress: typeof parsed.progress === "number" ? parsed.progress : 45,
          };
        }
      } catch {}
    }

    const legacyUserRaw = localStorage.getItem("dataprep_userdata");
    let legacyUserData: UserData | undefined;
    if (legacyUserRaw) {
      try {
        const parsed = JSON.parse(legacyUserRaw);
        if (parsed && typeof parsed === "object") {
          legacyUserData = {
            xp: typeof parsed.xp === "number" ? parsed.xp : 0,
            reviewedCount: typeof parsed.reviewedCount === "number" ? parsed.reviewedCount : 0,
            lastActive: typeof parsed.lastActive === "string" ? parsed.lastActive : new Date().toISOString(),
          };
        }
      } catch {}
    }

    return {
      ...(legacyTier && EXPERIENCE_TIERS[legacyTier] ? { experienceTier: legacyTier } : {}),
      ...(legacyBookmarks.length > 0 ? { bookmarks: legacyBookmarks } : {}),
      ...(legacyTopic ? { lastTopic: legacyTopic } : {}),
      ...(legacyUserData ? { userData: legacyUserData } : {}),
    };
  } catch {
    return {};
  }
}

function generateSecureId(prefix: string): string {
  if (typeof crypto !== "undefined") {
    if (typeof crypto.randomUUID === "function") {
      return `${prefix}_${crypto.randomUUID()}`;
    }
    if (typeof crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      return `${prefix}_${hex}`;
    }
  }
  const timestamp = Date.now().toString(36);
  const perf = typeof performance !== "undefined" ? Math.floor(performance.now()).toString(36) : "";
  return `${prefix}_${timestamp}${perf}`;
}

// Debounced Edge Sync — opt-in only so local-only privacy promise is honored (MDE-26, MDE-27)
let edgeSyncTimeout: ReturnType<typeof setTimeout> | null = null;
function getOrCreateSyncCredentials(): { userId: string; userToken: string } | null {
  if (typeof window === "undefined") return null;
  try {
    let userId = localStorage.getItem("dataprep_user_id");
    if (!userId) {
      userId = generateSecureId("usr");
      localStorage.setItem("dataprep_user_id", userId);
    }
    // Persist token in localStorage alongside userId so closing a tab never causes 403 mismatch (MDE-26)
    let userToken = localStorage.getItem("dataprep_user_token");
    if (!userToken && typeof sessionStorage !== "undefined") {
      try {
        userToken = sessionStorage.getItem("dataprep_user_token");
      } catch {}
    }
    if (!userToken) {
      userToken = generateSecureId("tok");
    }
    localStorage.setItem("dataprep_user_token", userToken);
    return { userId, userToken };
  } catch {
    return null;
  }
}

function queueEdgeProgressSync(state: UserStoreState, onError?: (msg: string | null) => void) {
  if (typeof window === "undefined" || process.env.NODE_ENV === "test") return;
  if (!state.cloudSyncEnabled) return;
  if (edgeSyncTimeout) clearTimeout(edgeSyncTimeout);
  edgeSyncTimeout = setTimeout(async () => {
    try {
      const creds = getOrCreateSyncCredentials();
      if (!creds) return;
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${creds.userToken}`,
        },
        body: JSON.stringify({
          userId: creds.userId,
          progress: {
            experienceTier: state.experienceTier,
            bookmarks: state.bookmarks,
            lastTopic: state.lastTopic,
            userData: state.userData,
            decisionLedger: state.decisionLedger,
            diagnosticScore: state.diagnosticScore,
          },
        }),
      });
      if (!res.ok) {
        onError?.(`Cloud sync failed (HTTP ${res.status}). Local progress is still saved.`);
      } else {
        onError?.(null);
      }
    } catch {
      onError?.("Cloud sync unavailable offline. Local progress is still saved.");
    }
  }, 800);
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set, get) => ({
      isInitialized: false,
      experienceTier: DEFAULT_TIER,
      bookmarks: [],
      lastTopic: DEFAULT_TOPIC,
      userData: {
        xp: 0,
        reviewedCount: 0,
        lastActive: new Date().toISOString(),
      },
      decisionLedger: {},
      diagnosticScore: null,
      cloudSyncEnabled: false,
      lastSyncError: null,

      setCloudSyncEnabled: (enabled) => {
        set({ cloudSyncEnabled: enabled, lastSyncError: null });
        if (enabled) {
          queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
        }
      },

      deleteCloudProgress: async () => {
        if (typeof window === "undefined") return false;
        const userId = localStorage.getItem("dataprep_user_id");
        const userToken = localStorage.getItem("dataprep_user_token");
        if (!userId || !userToken) return true;
        try {
          const res = await fetch(`/api/progress?userId=${encodeURIComponent(userId)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${userToken}` },
          });
          return res.ok;
        } catch {
          return false;
        }
      },

      setExperienceTier: (tier) => {
        const starting = EXPERIENCE_TIERS[tier]?.startingPath;
        set((state) => ({
          experienceTier: tier,
          // Keep legacy storage key in sync for backwards compatibility
          lastTopic:
            state.lastTopic.title === DEFAULT_TOPIC.title && starting
              ? {
                  title: starting.title,
                  href: starting.href,
                  category: starting.module,
                  progress: 15,
                }
              : state.lastTopic,
        }));
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("dataprep_experience_tier", tier);
          } catch {}
        }
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
      },

      toggleBookmark: (id) => {
        const current = get().bookmarks;
        const exists = current.includes(id);
        const updated = exists ? current.filter((b) => b !== id) : [...current, id];
        set({ bookmarks: updated });

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("dataprep_bookmarks", JSON.stringify(updated));
          } catch {}
        }
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
        return !exists; // true if newly added, false if removed
      },

      isBookmarked: (id) => {
        return get().bookmarks.includes(id);
      },

      setBookmarks: (bookmarks) => {
        const safe = Array.isArray(bookmarks) ? bookmarks.filter((x): x is string => typeof x === "string") : [];
        set({ bookmarks: safe });
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("dataprep_bookmarks", JSON.stringify(safe));
          } catch {}
        }
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
      },

      recordLastTopic: (topic) => {
        const payload: LastTopicData = {
          title: topic.title,
          href: topic.href,
          category: topic.category || "Last Visited",
          progress: typeof topic.progress === "number" ? topic.progress : 50,
        };
        set({ lastTopic: payload });

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(
              "dataprep_last_topic",
              JSON.stringify({ ...payload, timestamp: Date.now() })
            );
          } catch {}
        }
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
      },

      recordReviewedCard: (xpGain = 25) => {
        set((state) => {
          const nextData: UserData = {
            reviewedCount: state.userData.reviewedCount + 1,
            xp: state.userData.xp + xpGain,
            lastActive: new Date().toISOString(),
          };
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("dataprep_userdata", JSON.stringify(nextData));
            } catch {}
          }
          return { userData: nextData };
        });
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
      },

      recordDecision: (decisionId, choiceId) => {
        set((state) => ({
          decisionLedger: {
            ...state.decisionLedger,
            [decisionId]: choiceId,
          },
        }));
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
      },

      setDiagnosticScore: (score, recommendedTier) => {
        set((state) => {
          const tier = recommendedTier || state.experienceTier;
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("dataprep_experience_tier", tier);
            } catch {}
          }
          return {
            diagnosticScore: score,
            experienceTier: tier,
          };
        });
        queueEdgeProgressSync(get(), (msg) => set({ lastSyncError: msg }));
      },

      resetProgress: () => {
        set({
          isInitialized: true,
          experienceTier: DEFAULT_TIER,
          bookmarks: [],
          lastTopic: DEFAULT_TOPIC,
          userData: { xp: 0, reviewedCount: 0, lastActive: new Date().toISOString() },
          decisionLedger: {},
          diagnosticScore: null,
          cloudSyncEnabled: false,
          lastSyncError: null,
        });
        if (typeof window !== "undefined") {
          try {
            const keysToClear = [
              "dataprep_bookmarks",
              "fabric_arch_bookmarks_v1",
              "fabric_python_bookmarks_v1",
              "code_practice_bookmarks",
              "search_topics_bookmarks",
              "dataprep_userdata",
              "dataprep_last_topic",
              "dataprep_experience_tier",
              "dataprep_user_token",
              "mde_studio_notes_v1",
              "mde_review_queue_v1",
              "mde_whiteboard_mastered_v1",
              "whiteboard_mastered",
            ];
            for (const k of keysToClear) localStorage.removeItem(k);
            if (typeof sessionStorage !== "undefined") {
              sessionStorage.removeItem("dataprep_user_token");
            }
          } catch {}
        }
      },
    }),
    {
      name: "dataprep_user_store_v1",
      storage: createJSONStorage(() => localStorage),
      // Hydration guard & merge legacy data if store is fresh
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const legacy = getInitialLegacyData();
        if (legacy.experienceTier && (!state.experienceTier || state.experienceTier === DEFAULT_TIER)) {
          state.experienceTier = legacy.experienceTier;
        }
        if (legacy.bookmarks && legacy.bookmarks.length > 0 && state.bookmarks.length === 0) {
          state.bookmarks = legacy.bookmarks;
        }
        if (legacy.userData && !state.isInitialized) {
          state.userData = legacy.userData;
          state.isInitialized = true;
        }
        if (legacy.lastTopic && state.lastTopic.title === DEFAULT_TOPIC.title) {
          state.lastTopic = legacy.lastTopic;
        }
      },
    }
  )
);
