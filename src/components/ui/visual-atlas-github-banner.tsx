"use client";

import React from "react";
import { ExternalLink, FolderGit2 } from "lucide-react";
import { VISUAL_ATLAS_REPO_LINKS } from "@/lib/github-visual-assets";

interface VisualAtlasGitHubBannerProps {
  title?: string;
  description?: string;
  compact?: boolean;
}

export function VisualAtlasGitHubBanner({
  title = "Visual Atlas Assets Hosted on GitHub",
  description = "All 52 whiteboard blueprints and 37 visual cheatsheet .webp files (light & dark variants) are stored directly in our open-source GitHub repositories rather than served as static website assets.",
  compact = false,
}: VisualAtlasGitHubBannerProps) {
  return (
    <section
      aria-label="GitHub Visual Atlas Repositories"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <FolderGit2 size={16} className="shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-[var(--foreground)] [text-wrap:balance]">
              {title}
            </h2>
          </div>
          {!compact && (
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed [text-wrap:pretty]">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {VISUAL_ATLAS_REPO_LINKS.map((item) => (
          <a
            key={item.url}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-sky-700 hover:text-white text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition-colors"
          >
            <span>{item.name}</span>
            <ExternalLink size={12} className="shrink-0 opacity-75" aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
