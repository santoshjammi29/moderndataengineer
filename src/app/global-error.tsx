"use client";

import { useEffect } from "react";

const CHUNK_ERROR_RE =
  /evaluating '[^']*\[[^\]]*\]\.call'|cannot read properties of undefined \(reading 'call'\)|chunkloaderror|loading chunk|loading css chunk|failed to fetch dynamically imported module|importing a module script failed/i;

export default function RootGlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError = CHUNK_ERROR_RE.test(
    `${error?.name || ""} ${error?.message || ""} ${error?.stack || ""}`
  );

  useEffect(() => {
    console.error("[Root Global Error]", error);
    if (isChunkError && typeof window !== "undefined") {
      try {
        const key = `mde_root_reload:${window.location.pathname}`;
        const lastAttempt = Number(window.sessionStorage.getItem(key) || "0");
        if (!lastAttempt || Date.now() - lastAttempt > 30_000) {
          window.sessionStorage.setItem(key, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }, [error, isChunkError]);

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0b] text-slate-100 px-4 py-16 text-center font-sans">
        <h1 className="text-2xl font-bold mb-2">Refreshing Page</h1>
        <p className="max-w-md text-sm text-slate-400 mb-6">
          {isChunkError
            ? "A newer deployment is live. Click below to reload the latest assets."
            : "An unexpected runtime error occurred. Reload to restore a clean session."}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => (typeof window !== "undefined" ? window.location.reload() : reset())}
            className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            Reload Page
          </button>
          {/* Hard navigation intentionally bypasses broken client router / stale webpack runtime */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="px-4 py-2 rounded-lg border border-slate-700 text-slate-200 text-xs font-semibold"
          >
            Return to Home
          </a>
        </div>
      </body>
    </html>
  );
}
