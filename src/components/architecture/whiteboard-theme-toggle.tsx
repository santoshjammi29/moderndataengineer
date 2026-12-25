"use client";

import React from "react";
import { Moon, Sun, RotateCcw } from "lucide-react";
import { useDiagramTheme } from "@/lib/diagram-theme";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface WhiteboardThemeToggleProps {
  className?: string;
  size?: "xs" | "sm" | "md";
  showLabel?: boolean;
}

export function WhiteboardThemeToggle({
  className,
  size = "sm",
  showLabel = true,
}: WhiteboardThemeToggleProps) {
  const [theme, setTheme, , meta] = useDiagramTheme();

  const handleSelect = (target: "dark" | "light") => {
    if (theme === target) return;
    setTheme(target);
    toast.success(
      target === "dark"
        ? "Whiteboard: Switched to Dark Slate Blueprint"
        : "Whiteboard: Switched to Light Whiteboard Canvas"
    );
  };

  const isDark = theme === "dark";

  return (
    <div
      role="group"
      aria-label="Whiteboard canvas theme switcher"
      className={cn(
        "inline-flex items-center p-0.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shadow-xs select-none",
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => handleSelect("dark")}
        aria-pressed={isDark}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg font-medium transition-all cursor-pointer touch-manipulation",
          size === "xs" && "px-2 py-0.5 text-[10px]",
          size === "sm" && "px-2.5 py-1 text-xs",
          size === "md" && "px-3 py-1.5 text-xs sm:text-sm",
          isDark
            ? "bg-purple-700 text-white font-semibold shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        )}
        title="View in Dark Slate Blueprint mode"
      >
        <Moon size={size === "xs" ? 11 : 13} className={isDark ? "text-purple-200 e-ink:text-white" : "text-slate-400 e-ink:text-[#111111]"} />
        {showLabel && <span>Dark Blueprint</span>}
      </button>

      <button
        type="button"
        onClick={() => handleSelect("light")}
        aria-pressed={!isDark}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg font-medium transition-all cursor-pointer touch-manipulation",
          size === "xs" && "px-2 py-0.5 text-[10px]",
          size === "sm" && "px-2.5 py-1 text-xs",
          size === "md" && "px-3 py-1.5 text-xs sm:text-sm",
          !isDark
            ? "bg-amber-700 text-white font-bold shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        )}
        title="View in Light Whiteboard Canvas mode"
      >
        <Sun size={size === "xs" ? 11 : 13} className={!isDark ? "text-amber-100 e-ink:text-white" : "text-amber-400 e-ink:text-[#111111]"} />
        {showLabel && <span>Light Canvas</span>}
      </button>

      {meta?.isOverridden && (
        <button
          type="button"
          onClick={() => {
            meta.resetToSiteTheme();
            toast.success(`Synced diagrams to ${meta.siteTheme} theme`);
          }}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer touch-manipulation",
            size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-[11px]"
          )}
          title={`Override active — click to follow site (${meta.siteTheme}) theme`}
          aria-label="Reset diagram canvas to match site theme"
        >
          <RotateCcw size={size === "xs" ? 10 : 12} />
          {showLabel && <span className="hidden lg:inline">Auto</span>}
        </button>
      )}
    </div>
  );
}

/**
 * Compact floating icon toggle for overlaying directly on whiteboard cards
 */
export function WhiteboardFloatingThemeToggle({
  className,
}: {
  className?: string;
}) {
  const [theme, , toggleTheme] = useDiagramTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleTheme();
        toast.success(
          !isDark
            ? "Switched to Dark Slate Blueprint"
            : "Switched to Light Whiteboard Canvas"
        );
      }}
      className={cn(
        "p-1.5 sm:p-2 rounded-xl bg-black/75 hover:bg-black/90 text-white/90 hover:text-white backdrop-blur-md border border-white/15 transition-all shadow-md cursor-pointer flex items-center gap-1.5 text-[11px] font-semibold touch-manipulation",
        className
      )}
      title={isDark ? "Switch to Light Canvas" : "Switch to Dark Slate Blueprint"}
      aria-label="Toggle diagram theme"
    >
      {isDark ? (
        <>
          <Moon size={13} className="text-purple-300" />
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun size={13} className="text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}
