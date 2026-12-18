"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

const CHUNK_ERROR_RE =
  /evaluating '[^']*\[[^\]]*\]\.call'|cannot read properties of undefined \(reading 'call'\)|chunkloaderror|loading chunk|loading css chunk|failed to fetch dynamically imported module|importing a module script failed/i;

function isChunkOrModuleMismatchError(error: Error | null | undefined): boolean {
  const text = `${error?.name || ""} ${error?.message || ""} ${error?.stack || ""}`;
  return CHUNK_ERROR_RE.test(text);
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError = isChunkOrModuleMismatchError(error);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    console.error("[Runtime Uncaught Error]", error);

    // Automatically recover once from stale webpack chunk / deployment skew errors
    // (e.g. Safari "undefined is not an object (evaluating 'u[e].call')" or ChunkLoadError).
    if (isChunkError && typeof window !== "undefined") {
      try {
        const key = `mde_chunk_reload:${window.location.pathname}`;
        const lastAttempt = Number(window.sessionStorage.getItem(key) || "0");
        const now = Date.now();
        if (!lastAttempt || now - lastAttempt > 30_000) {
          window.sessionStorage.setItem(key, String(now));
          setReloading(true);
          window.location.reload();
        }
      } catch {
        // Ignore storage restrictions in private browsing
      }
    }
  }, [error, isChunkError]);

  const handleRetry = () => {
    if (isChunkError && typeof window !== "undefined") {
      window.location.reload();
      return;
    }
    reset();
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)] mb-2">
        {reloading ? "Refreshing Latest Site Version..." : "Execution Exception Encountered"}
      </h1>
      <p className="max-w-md text-sm text-[var(--muted-foreground)] mb-4">
        {isChunkError
          ? "A newer version of the site was deployed while this page was cached. Reloading fetches the latest bundles cleanly."
          : "An unexpected error occurred while executing this component isolate. State has been safely contained."}
      </p>

      {error?.message && !reloading && (
        <div className="max-w-xl w-full p-3 mb-6 rounded-lg bg-[var(--card)] border border-[var(--border)] text-left font-mono text-[11px] text-amber-600 dark:text-amber-400 overflow-x-auto">
          {error.message}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isChunkError ? "Reload Page" : "Retry Operation"}
        </button>

        {/* Hard navigation intentionally bypasses broken client router / stale webpack runtime */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] text-xs font-semibold hover:bg-[var(--accent)] transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          Return to Overview
        </a>
      </div>
    </div>
  );
}
