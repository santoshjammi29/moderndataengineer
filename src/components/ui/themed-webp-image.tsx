"use client";

import React from "react";
import { ExternalLink, FolderGit2, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { type DiagramTheme } from "@/lib/diagram-theme";
import { resolveGitHubVisualAsset } from "@/lib/github-visual-assets";

interface ThemedWebpImageProps {
  src: string;
  alt: string;
  theme: DiagramTheme;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  style?: React.CSSProperties;
  priority?: boolean;
  useNextImage?: boolean;
}

/**
 * Renders a repository-hosted Visual Atlas link card pointing directly to the
 * canonical `.webp` file and directory in GitHub (`assets/whiteboards/` or
 * `assets/cheatsheets/`). Visual Atlas `.webp` images are stored exclusively
 * in GitHub repositories and are not published to the website or R2.
 */
export function ThemedWebpImage({
  src,
  alt,
  theme,
  className,
}: ThemedWebpImageProps) {
  const asset = resolveGitHubVisualAsset(src, theme);
  const kindLabel =
    asset.kind === "cheatsheet" ? "Cheatsheet Visual (.webp)" : "Whiteboard Blueprint (.webp)";

  return (
    <div
      data-github-visual-asset={asset.repoPath}
      data-diagram-theme={theme}
      className={cn(
        "w-full h-full min-h-[180px] flex flex-col items-center justify-center gap-3 p-4 sm:p-5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/80 text-center",
        className
      )}
    >
      <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        <ImageIcon size={14} className="shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
        <span>{kindLabel}</span>
      </div>

      <p className="text-sm font-bold text-[var(--foreground)] max-w-md leading-snug [text-wrap:balance] [overflow-wrap:anywhere]">
        {alt}
      </p>

      <code className="text-[11px] font-mono text-[var(--muted-foreground)] bg-[var(--surface-1)] border border-[var(--border)] px-2.5 py-1 rounded-md max-w-full [overflow-wrap:anywhere]">
        {asset.repoLabel}/{asset.repoPath}
      </code>

      <div
        className="flex flex-wrap items-center justify-center gap-2 pt-1"
        onClick={(e) => e.stopPropagation()}
      >
        <a
          href={asset.blobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors shadow-xs"
        >
          <ExternalLink size={13} aria-hidden="true" />
          <span>View .webp on GitHub</span>
        </a>

        <a
          href={asset.directoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition-colors"
        >
          <FolderGit2 size={13} aria-hidden="true" />
          <span>Browse GitHub Repo</span>
        </a>
      </div>
    </div>
  );
}
