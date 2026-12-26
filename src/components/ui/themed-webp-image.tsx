"use client";

import React, { useState, useEffect } from "react";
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
 * Renders pre-rendered dark-slate and light-canvas repository-hosted `.webp`
 * whiteboards & cheatsheets from GitHub Raw (`assets/whiteboards/` & `assets/whiteboards/dark/`),
 * switching seamlessly across Dark, Light, Grey, and E-Ink themes with zero CSS inversion hacks.
 */
export function ThemedWebpImage({
  src,
  alt,
  theme,
  className,
  style,
  priority,
}: ThemedWebpImageProps) {
  const asset = resolveGitHubVisualAsset(src, theme);
  const [darkFailed, setDarkFailed] = useState(false);
  const [lightFailed, setLightFailed] = useState(false);
  const isDark = theme === "dark";

  useEffect(() => {
    setDarkFailed(false);
    setLightFailed(false);
  }, [asset.repoPath]);

  const kindLabel =
    asset.kind === "cheatsheet" ? "Cheatsheet Visual (.webp)" : "Whiteboard Blueprint (.webp)";

  const bothFailed = darkFailed && lightFailed;

  if (bothFailed) {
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
          <ImageIcon size={14} className="shrink-0 text-sky-600 dark:text-sky-400 e-ink:text-[#111111]" aria-hidden="true" />
          <span>{kindLabel}</span>
        </div>

        <p className="text-sm font-bold text-[var(--foreground)] max-w-md leading-snug [text-wrap:balance] [overflow-wrap:anywhere]">
          {alt}
        </p>

        <div
          className="flex flex-wrap items-center justify-center gap-2 pt-1"
          onClick={(e) => e.stopPropagation()}
        >
          <a
            href={asset.blobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors shadow-xs e-ink:bg-[#111111] e-ink:hover:bg-[#2b2b2b] e-ink:text-white e-ink:border e-ink:border-[#111111]"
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

  const activeSrc = isDark
    ? darkFailed
      ? asset.lightRawUrl
      : asset.darkRawUrl
    : lightFailed
      ? asset.darkRawUrl
      : asset.lightRawUrl;

  return (
    <div
      data-github-visual-asset={asset.repoPath}
      data-diagram-theme={theme}
      className={cn(
        "relative w-full h-full overflow-hidden flex items-center justify-center group/webp transition-colors duration-300 whiteboard-container-themed",
        isDark ? "whiteboard-container-dark" : "whiteboard-container-light",
        className
      )}
      style={style}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={activeSrc}
        src={activeSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => {
          if (activeSrc === asset.darkRawUrl) setDarkFailed(true);
          else setLightFailed(true);
        }}
        className={cn(
          "w-full h-full object-contain block select-none transition-opacity duration-200",
          isDark ? "whiteboard-dark" : "whiteboard-light"
        )}
      />
      <a
        href={asset.blobUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title="Open original .webp on GitHub"
        className={cn(
          "absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-semibold opacity-0 group-hover/webp:opacity-100 focus:opacity-100 transition-opacity shadow-sm",
          isDark
            ? "bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm border border-white/15"
            : "bg-slate-900/80 hover:bg-slate-900 text-white"
        )}
      >
        <ExternalLink size={11} aria-hidden="true" />
        <span>GitHub</span>
      </a>
    </div>
  );
}
