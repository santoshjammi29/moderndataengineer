"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Type,
  Minus,
  Plus,
  Check,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useTextSize,
} from "@/components/providers/text-size-provider";

interface TextSizeControllerProps {
  className?: string;
  collapsed?: boolean;
  align?: "start" | "end" | "center";
  direction?: "up" | "down";
}

/**
 * Primary Typography & Font Controller for Desktop Sidebar & Settings
 */
export function TextSizeController({
  className,
  collapsed = false,
  align = "start",
  direction = "up",
}: TextSizeControllerProps) {
  const {
    textSize,
    currentOption,
    options,
    setTextSize,
    increaseTextSize,
    decreaseTextSize,
    resetTextSize,
    canIncrease,
    canDecrease,
    fontFamily,
    currentFontFamilyOption,
    fontFamilyOptions,
    setFontFamily,
  } = useTextSize();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"scale" | "family">("scale");
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click or escape
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Collapsed Sidebar View (compact icon button)
  if (collapsed) {
    return (
      <div ref={containerRef} className={cn("relative w-full", className)}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            "flex items-center justify-center w-full p-2 rounded-xl text-sm font-medium transition-colors cursor-pointer select-none",
            "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]",
            isOpen && "bg-[var(--surface-3)] text-[var(--foreground)]"
          )}
          aria-label={`Font: ${currentFontFamilyOption.label}, Size: ${currentOption.scaleLabel}. Click to change font and text scale.`}
          aria-expanded={isOpen}
          title={`Font & Size: ${currentFontFamilyOption.label} (${currentOption.scaleLabel})`}
        >
          <div className="relative flex items-center justify-center">
            <Type size={18} />
            <span
              className={cn(
                "absolute -bottom-1 -right-1 text-[11px] font-mono font-bold leading-none px-0.5 rounded",
                textSize === "base" && fontFamily === "inter"
                  ? "text-[var(--muted-foreground)]"
                  : "text-blue-700 dark:text-blue-400 bg-blue-500/20"
              )}
            >
              {currentOption.scaleLabel.replace("%", "")}
            </span>
          </div>
        </button>

        {/* Collapsed Popover */}
        {isOpen && (
          <div
            role="dialog"
            aria-label="Font and text scale presets"
            className={cn(
              "absolute z-50 w-72 p-2 rounded-2xl border shadow-xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150",
              "bg-[var(--card)] border-[var(--border)]",
              direction === "up" ? "bottom-0 mb-10" : "top-0 mt-10",
              "left-full ml-2"
            )}
          >
            {/* Popover Header Tabs */}
            <div className="flex items-center gap-1 p-1 mb-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
              <button
                type="button"
                onClick={() => setActiveTab("scale")}
                className={cn(
                  "flex-1 py-1 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                  activeTab === "scale"
                    ? "bg-[var(--surface-1)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                Size ({currentOption.scaleLabel})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("family")}
                className={cn(
                  "flex-1 py-1 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                  activeTab === "family"
                    ? "bg-[var(--surface-1)] text-[var(--foreground)] shadow-xs"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                Font ({currentFontFamilyOption.label.split(" ")[0]})
              </button>
            </div>

            {activeTab === "scale" ? (
              <div className="space-y-1 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                {options.map((opt) => {
                  const isSelected = textSize === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setTextSize(opt.id, true);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "flex items-center justify-between w-full p-2 rounded-xl text-left transition-all cursor-pointer",
                        isSelected
                          ? "bg-[var(--surface-3)] border border-[var(--border-hover)]"
                          : "hover:bg-[var(--surface-2)] border border-transparent"
                      )}
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--foreground)]">
                          {opt.label}{" "}
                          <span className="text-[11px] text-[var(--muted-foreground)] font-mono">
                            {opt.scaleLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[150px]">
                          {opt.tagline}
                        </p>
                      </div>
                      {isSelected && <Check size={12} className="text-emerald-500" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                {fontFamilyOptions.map((fOpt) => {
                  const isSelected = fontFamily === fOpt.id;
                  return (
                    <button
                      key={fOpt.id}
                      onClick={() => {
                        setFontFamily(fOpt.id, true);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "flex items-center justify-between w-full p-2 rounded-xl text-left transition-all cursor-pointer",
                        isSelected
                          ? "bg-[var(--surface-3)] border border-[var(--border-hover)]"
                          : "hover:bg-[var(--surface-2)] border border-transparent"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--foreground)]">
                          {fOpt.label}
                        </div>
                        <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[180px]">
                          {fOpt.tagline}
                        </p>
                      </div>
                      <span
                        className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)] shrink-0 ml-2"
                        style={{ fontFamily: fOpt.fontFamily }}
                      >
                        {fOpt.previewSample}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Expanded View
  return (
    <div ref={containerRef} className={cn("relative w-full space-y-1.5", className)}>
      {/* Header & Trigger */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)] hover:text-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer select-none"
          aria-expanded={isOpen}
          aria-label="Typography and font settings menu"
        >
          <Type size={14} className="text-[var(--muted-foreground)]" />
          <span>Text Size</span>
          <ChevronUp
            size={12}
            className={cn(
              "text-[var(--muted-foreground)] transition-transform duration-200",
              isOpen ? "rotate-0" : "rotate-180"
            )}
          />
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            "text-[11px] font-mono font-semibold px-2 py-0.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-1",
            textSize === "base" && fontFamily === "inter"
              ? "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--surface-3)]"
              : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30 hover:bg-blue-500/20"
          )}
          title="Change font family or text scale"
        >
          <span>{currentOption.scaleLabel}</span>
        </button>
      </div>

      {/* Stepper Control Row: [ A− ] [ 100% / Reset ] [ A+ ] */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
        {/* Decrease button */}
        <button
          type="button"
          onClick={() => decreaseTextSize(true)}
          disabled={!canDecrease}
          className={cn(
            "flex-1 flex items-center justify-center py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer select-none",
            canDecrease
              ? "bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] hover:text-blue-500 dark:hover:text-blue-400 border border-[var(--border)] shadow-xs active:scale-95"
              : "opacity-40 cursor-not-allowed text-[var(--muted-foreground)]"
          )}
          title="Decrease text size (Alt + -)"
          aria-label="Decrease text size"
        >
          <span>A−</span>
        </button>

        {/* Center reset button */}
        <button
          type="button"
          onClick={() => {
            resetTextSize(true);
            setFontFamily("inter", true);
          }}
          className={cn(
            "px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer select-none text-center",
            textSize === "base" && fontFamily === "inter"
              ? "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)]"
              : "text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-blue-500/10 font-semibold"
          )}
          title="Reset to Default Font & 100% Scale"
          aria-label="Reset text size to default 100%"
        >
          <span>Reset</span>
        </button>

        {/* Increase button */}
        <button
          type="button"
          onClick={() => increaseTextSize(true)}
          disabled={!canIncrease}
          className={cn(
            "flex-1 flex items-center justify-center py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer select-none",
            canIncrease
              ? "bg-[var(--surface-1)] text-[var(--foreground)] hover:bg-[var(--surface-3)] hover:text-blue-500 dark:hover:text-blue-400 border border-[var(--border)] shadow-xs active:scale-95"
              : "opacity-40 cursor-not-allowed text-[var(--muted-foreground)]"
          )}
          title="Increase text size (Alt + +)"
          aria-label="Increase text size"
        >
          <span>A+</span>
        </button>
      </div>

      {/* Floating Popover Menu with Tabs */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose font and text scale"
          className={cn(
            "absolute z-50 w-72 p-2.5 rounded-2xl border shadow-xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150",
            "bg-[var(--card)] border-[var(--border)]",
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2",
            align === "start" && "left-0",
            align === "end" && "right-0",
            align === "center" && "left-1/2 -translate-x-1/2"
          )}
        >
          {/* Popover Header Switcher: Size vs Font */}
          <div className="flex items-center gap-1 p-1 mb-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setActiveTab("scale")}
              className={cn(
                "flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "scale"
                  ? "bg-[var(--surface-1)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              Text Scale ({currentOption.scaleLabel})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("family")}
              className={cn(
                "flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "family"
                  ? "bg-[var(--surface-1)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              Font Family
            </button>
          </div>

          {activeTab === "scale" ? (
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
              {options.map((opt) => {
                const isSelected = textSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setTextSize(opt.id, true);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between w-full p-2 rounded-xl text-left transition-all cursor-pointer group",
                      isSelected
                        ? "bg-[var(--surface-3)] border border-[var(--border-hover)] shadow-xs"
                        : "hover:bg-[var(--surface-2)] border border-transparent"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold leading-tight text-[var(--foreground)]">
                          {opt.label}
                        </span>
                        <span className="text-[11px] px-1.5 py-0.2 rounded font-mono uppercase bg-[var(--surface-2)] text-[var(--muted-foreground)] border border-[var(--border)]">
                          {opt.scaleLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[170px] leading-snug">
                        {opt.tagline}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-500/30">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
              {fontFamilyOptions.map((fOpt) => {
                const isSelected = fontFamily === fOpt.id;
                return (
                  <button
                    key={fOpt.id}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setFontFamily(fOpt.id, true);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between w-full p-2 rounded-xl text-left transition-all cursor-pointer group",
                      isSelected
                        ? "bg-[var(--surface-3)] border border-[var(--border-hover)] shadow-xs"
                        : "hover:bg-[var(--surface-2)] border border-transparent"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-xs font-bold leading-tight text-[var(--foreground)]"
                          style={{ fontFamily: fOpt.fontFamily }}
                        >
                          {fOpt.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[170px] leading-snug">
                        {fOpt.tagline}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border)]"
                        style={{ fontFamily: fOpt.fontFamily }}
                      >
                        {fOpt.previewSample}
                      </span>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-500/30">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick shortcuts info at footer */}
          <div className="mt-2 pt-1.5 border-t border-[var(--border)] flex items-center justify-between px-2 text-[11px] text-[var(--muted-foreground)]">
            <span>Shortcuts</span>
            <span className="font-mono">Alt + / Alt - / Alt 0</span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Segmented Pill Row for mobile drawers and compact settings
 */
export function TextSizeSegmentedPills({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const {
    textSize,
    options,
    setTextSize,
    increaseTextSize,
    decreaseTextSize,
    canIncrease,
    canDecrease,
  } = useTextSize();

  return (
    <div className={cn(compact ? "space-y-1.5 select-none" : "space-y-2 select-none", className)}>
      {/* Scrollable pill track */}
      <div
        role="radiogroup"
        aria-label="Text size presets"
        className={cn(
          "flex items-center gap-1 rounded-2xl bg-[var(--surface-1)] border border-[var(--border)] shadow-xs overflow-x-auto scrollbar-none",
          compact ? "p-1" : "gap-1.5 p-1.5"
        )}
      >
        {options.map((opt) => {
          const isSelected = textSize === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setTextSize(opt.id, true)}
              className={cn(
                "flex flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all cursor-pointer text-center shrink-0",
                compact ? "py-1 px-2 min-w-[44px]" : "py-1.5 px-2.5 min-w-[50px]",
                isSelected
                  ? "bg-blue-700 text-white shadow-xs e-ink:bg-[#111111] e-ink:text-white e-ink:border e-ink:border-[#111111]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
              )}
              title={`${opt.label}: ${opt.scaleLabel}`}
            >
              <span className="text-[11px] font-bold">{opt.scaleLabel}</span>
              {!compact && (
                <span className="text-[11px] truncate opacity-85">{opt.label}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Stepper Row */}
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => decreaseTextSize(true)}
          disabled={!canDecrease}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
            compact ? "py-1 px-2" : "py-1.5 px-3",
            canDecrease
              ? "bg-[var(--surface-1)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface-3)] active:scale-95"
              : "opacity-40 cursor-not-allowed border-[var(--border)] text-[var(--muted-foreground)]"
          )}
          aria-label="Decrease text size"
        >
          <Minus size={13} />
          <span>{compact ? "A-" : "Decrease (A-)"}</span>
        </button>

        <button
          type="button"
          onClick={() => increaseTextSize(true)}
          disabled={!canIncrease}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
            compact ? "py-1 px-2" : "py-1.5 px-3",
            canIncrease
              ? "bg-[var(--surface-1)] border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface-3)] active:scale-95"
              : "opacity-40 cursor-not-allowed border-[var(--border)] text-[var(--muted-foreground)]"
          )}
          aria-label="Increase text size"
        >
          <span>{compact ? "A+" : "Increase (A+)"}</span>
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}

/**
 * Compact Quick-Toggle Button for Mobile Header Top Bar
 */
export function TextSizeQuickToggle({
  className,
  size = 18,
}: {
  className?: string;
  size?: number;
}) {
  const {
    textSize,
    currentOption,
    options,
    setTextSize,
    increaseTextSize,
    decreaseTextSize,
    resetTextSize,
    fontFamily,
    currentFontFamilyOption,
    fontFamilyOptions,
    setFontFamily,
  } = useTextSize();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"scale" | "family">("scale");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "relative p-2 rounded-xl text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer",
          isOpen && "bg-[var(--surface-3)] text-[var(--foreground)]",
          className
        )}
        aria-label={`Current text scale: ${currentOption.scaleLabel}. Current font: ${currentFontFamilyOption.label}. Click to adjust.`}
        title={`Font & Size: ${currentFontFamilyOption.label} (${currentOption.scaleLabel})`}
      >
        <Type size={size} />
        {(textSize !== "base" || fontFamily !== "inter") && (
          <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-500" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 p-2 rounded-2xl border shadow-xl bg-[var(--card)] border-[var(--border)] z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-2 py-1 mb-1.5 border-b border-[var(--border)] flex items-center justify-between text-[11px] font-bold uppercase text-[var(--muted-foreground)]">
            <span>Text Size</span>
            <span className="font-mono text-blue-700 dark:text-blue-400 font-bold">{currentOption.scaleLabel}</span>
          </div>

          <div className="flex items-center gap-1 p-1 mb-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setActiveTab("scale")}
              className={cn(
                "flex-1 py-1 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "scale"
                  ? "bg-[var(--surface-1)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              Scale
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("family")}
              className={cn(
                "flex-1 py-1 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "family"
                  ? "bg-[var(--surface-1)] text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              Font
            </button>
          </div>

          {activeTab === "scale" ? (
            <>
              {/* Quick Stepper */}
              <div className="flex items-center gap-1 p-1 mb-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => decreaseTextSize(true)}
                  className="flex-1 flex items-center justify-center gap-1 py-1 rounded-lg text-xs font-bold hover:bg-[var(--surface-3)] text-[var(--foreground)] transition-colors"
                  title="Decrease font size"
                >
                  <Minus size={11} />
                  <span>A-</span>
                </button>
                <button
                  type="button"
                  onClick={() => resetTextSize(true)}
                  className="px-2 py-1 rounded-lg text-[11px] hover:bg-[var(--surface-3)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                  title="Reset to 100%"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => increaseTextSize(true)}
                  className="flex-1 flex items-center justify-center gap-1 py-1 rounded-lg text-xs font-bold hover:bg-[var(--surface-3)] text-[var(--foreground)] transition-colors"
                  title="Increase font size"
                >
                  <span>A+</span>
                  <Plus size={11} />
                </button>
              </div>

              {/* Presets List */}
              <div className="space-y-1 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                {options.map((opt) => {
                  const isSelected = textSize === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setTextSize(opt.id, true);
                        setIsOpen(false);
                      }}
                      className={cn(
                        "flex items-center justify-between w-full px-2.5 py-1.5 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer",
                        isSelected
                          ? "bg-[var(--surface-3)] text-[var(--foreground)] font-bold"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span>{opt.label}</span>
                        <span className="text-[11px] text-[var(--muted-foreground)] font-mono">
                          {opt.scaleLabel}
                        </span>
                      </div>
                      {isSelected && <Check size={12} className="text-emerald-500" />}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
              {fontFamilyOptions.map((fOpt) => {
                const isSelected = fontFamily === fOpt.id;
                return (
                  <button
                    key={fOpt.id}
                    onClick={() => {
                      setFontFamily(fOpt.id, true);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between w-full px-2.5 py-1.5 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[var(--surface-3)] text-[var(--foreground)] font-bold"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                    )}
                  >
                    <span style={{ fontFamily: fOpt.fontFamily }}>{fOpt.label}</span>
                    {isSelected && <Check size={12} className="text-emerald-500" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
