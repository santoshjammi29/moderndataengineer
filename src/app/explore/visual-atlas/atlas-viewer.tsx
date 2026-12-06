"use client";

import { ExternalLink, FolderGit2, Image as ImageIcon } from "lucide-react";
import { GITHUB_VISUAL_REPOS, getVisualAtlasGitHubUrl } from "@/lib/github-visual-assets";

export function AtlasViewer({ file, title }: { file: string; title: string }) {
  const stem = file.replace(/^\/?visual-atlas\//, "").replace(/^\/+/, "");
  const darkWebp = getVisualAtlasGitHubUrl(stem, "-dark.webp");
  const lightWebp = getVisualAtlasGitHubUrl(stem, "-light.webp");
  const svgUrl = getVisualAtlasGitHubUrl(stem, ".svg");
  const png4kUrl = getVisualAtlasGitHubUrl(stem, "-4k.png");

  return (
    <div
      data-github-visual-atlas={stem}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface-1)] p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--muted-foreground)]">
        <ImageIcon size={15} className="shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
        <span>GitHub-Hosted Visual Atlas Asset</span>
      </div>

      <div className="space-y-1">
        <p className="text-base sm:text-lg font-bold text-[var(--foreground)] [text-wrap:balance]">
          {title}
        </p>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] [text-wrap:pretty]">
          Visual Atlas images (`.webp`, `.png`, `.svg`) are stored in the GitHub repository under{" "}
          <code className="font-mono text-xs">assets/visual-atlas/{stem}.*</code> and are not served directly from the website.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={darkWebp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold transition-colors"
        >
          <ExternalLink size={14} aria-hidden="true" />
          <span>Dark .webp on GitHub</span>
        </a>
        <a
          href={lightWebp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] text-xs sm:text-sm font-semibold transition-colors"
        >
          <ExternalLink size={14} aria-hidden="true" />
          <span>Light .webp on GitHub</span>
        </a>
        <a
          href={svgUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition-colors"
        >
          <span>Editable SVG ↗</span>
        </a>
        <a
          href={png4kUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition-colors"
        >
          <span>4K PNG ↗</span>
        </a>
        <a
          href={GITHUB_VISUAL_REPOS.hub.visualAtlasDirUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--foreground)] border border-[var(--border)] text-xs font-semibold transition-colors"
        >
          <FolderGit2 size={14} aria-hidden="true" />
          <span>Browse GitHub Folder</span>
        </a>
      </div>
    </div>
  );
}
