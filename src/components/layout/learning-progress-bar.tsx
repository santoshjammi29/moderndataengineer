"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Lock, ChevronRight, BookOpen, Zap, Layers, MessageSquare, Compass, BookMarked } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/useUserStore";
import { EXPERIENCE_TIERS } from "@/lib/user-progress";

export interface CurriculumStep {
  step: number;
  id: string;
  title: string;
  shortTitle: string;
  href: string;
  icon: React.ElementType;
  minQas: number;
}

export const CURRICULUM_STEPS: CurriculumStep[] = [
  {
    step: 1,
    id: "concepts",
    title: "Key Concepts",
    shortTitle: "Concepts",
    href: "/concepts",
    icon: BookOpen,
    minQas: 0,
  },
  {
    step: 2,
    id: "guided-learning",
    title: "Guided Learning",
    shortTitle: "Journey",
    href: "/guided-learning",
    icon: BookMarked,
    minQas: 5,
  },
  {
    step: 3,
    id: "spark-engine",
    title: "Spark Engine",
    shortTitle: "Spark",
    href: "/spark-engine",
    icon: Zap,
    minQas: 15,
  },
  {
    step: 4,
    id: "modern-stack",
    title: "Modern Stack",
    shortTitle: "Modern Stack",
    href: "/modern-stack",
    icon: Layers,
    minQas: 30,
  },
  {
    step: 5,
    id: "qa-prep",
    title: "Q&A Prep Hub",
    shortTitle: "Q&A Hub",
    href: "/qa-prep",
    icon: MessageSquare,
    minQas: 45,
  },
  {
    step: 6,
    id: "architecture",
    title: "Architecture Hub",
    shortTitle: "Architecture",
    href: "/architecture",
    icon: Compass,
    minQas: 60,
  },
];

export function LearningProgressBar() {
  const pathname = usePathname();
  const experienceTier = useUserStore((s) => s.experienceTier);
  const reviewedCount = useUserStore((s) => s.userData.reviewedCount);
  const tierConfig = EXPERIENCE_TIERS[experienceTier] || EXPERIENCE_TIERS.associate;

  // Identify active step from URL
  const activeStep = useMemo(() => {
    if (!pathname) return 1;
    const match = CURRICULUM_STEPS.find((s) => pathname.startsWith(s.href));
    if (match) return match.step;
    if (pathname.startsWith("/code-practice")) return 2;
    if (pathname.startsWith("/learning-paths")) return 1;
    if (pathname.startsWith("/guided-learning")) return 2;
    return 1;
  }, [pathname]);

  // Overall progress percentage based on reviewed count and current step
  const progressPercent = useMemo(() => {
    const stepWeight = ((activeStep - 1) / 6) * 60;
    const reviewWeight = Math.min(40, (reviewedCount / 50) * 40);
    return Math.min(100, Math.round(stepWeight + reviewWeight));
  }, [activeStep, reviewedCount]);

  const activeStepConfig = CURRICULUM_STEPS[activeStep - 1] || CURRICULUM_STEPS[0];

  return (
    <div className="mineral-nav w-full bg-[var(--mineral-glass-bg,var(--surface-0))] border-b border-[var(--mineral-border,var(--border))] py-2 px-4 sm:px-6 lg:px-8 text-xs sticky top-14 lg:top-0 z-30 shadow-sm">
      <div className="mx-auto w-full max-w-7xl 2xl:max-w-[1800px] 3xl:max-w-[2200px] 4xl:max-w-none flex items-center justify-between gap-4">
        {/* Left: Active Location & Track Indicator */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-[11px] bg-blue-500/12 text-blue-700 dark:text-blue-300 border border-blue-500/25 e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]">
            {tierConfig.label} rail
          </span>
          <div className="flex items-center gap-1.5 font-semibold text-[var(--foreground)]">
            <span className="text-[var(--muted-foreground)]">Location:</span>
            <span className="text-blue-700 dark:text-blue-400 font-bold e-ink:text-[#111111]">Step {activeStep} of 6</span>
            <span className="hidden md:inline font-bold text-[var(--foreground)] truncate max-w-[180px]">
              ({activeStepConfig.title})
            </span>
          </div>
        </div>

        {/* Center: Stepper Rail with connecting line */}
        <div className="hidden lg:flex items-center gap-1.5 flex-1 max-w-xl mx-4">
          <div className="relative w-full flex items-center justify-between">
            {/* Background line */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-[var(--surface-2)] rounded-full -z-0" />
            
            {/* Filled line */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-700 dark:bg-blue-500 e-ink:bg-[#111111] rounded-full transition-[width] duration-300 -z-0"
              style={{ width: `${((activeStep - 1) / 5) * 100}%` }}
            />

            {CURRICULUM_STEPS.map((s) => {
              const isPast = s.step < activeStep;
              const isCurrent = s.step === activeStep;
              const isUnlocked =
                s.minQas === 0 ||
                reviewedCount >= s.minQas ||
                experienceTier !== "beginner";

              return (
                <Link prefetch={false}
                  key={s.step}
                  href={s.href}
                  aria-current={isCurrent ? "step" : undefined}
                  className="group relative z-10 flex flex-col items-center"
                  title={`${s.step}. ${s.title}${!isUnlocked ? " (Locked)" : ""}`}
                >
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-[background-color,color,border-color,transform] border",
                      isCurrent
                        ? "bg-blue-700 text-white border-blue-500 ring-2 ring-blue-500/30 scale-110 shadow-md e-ink:bg-[#eeebe3] e-ink:text-[#111111] e-ink:border-[#111111]"
                        : isPast
                        ? "bg-emerald-700 text-white border-emerald-500 shadow-sm e-ink:bg-white e-ink:text-[#111111] e-ink:border-[#111111]"
                        : isUnlocked
                        ? "bg-[var(--surface-1)] text-[var(--muted-foreground)] border-[var(--border)] group-hover:border-blue-500 group-hover:text-[var(--foreground)]"
                        : "bg-[var(--surface-2)] text-[var(--muted-foreground)] border-[var(--border)]"
                    )}
                  >
                    {isPast ? <Check size={11} className="stroke-[3]" aria-hidden="true" /> : isUnlocked ? s.step : <Lock size={10} aria-hidden="true" />}
                  </div>
                  <span
                    className={cn(
                      "absolute top-7 text-[10px] font-semibold whitespace-nowrap transition-colors pointer-events-none opacity-0 group-hover:opacity-100",
                      isCurrent ? "text-blue-700 dark:text-blue-300 opacity-100 font-bold" : "text-[var(--muted-foreground)]"
                    )}
                  >
                    {s.shortTitle}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Progress % & Next Step CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
            <span>Overall:</span>
            <span className="font-bold text-[var(--foreground)]">{progressPercent}%</span>
          </div>

          {activeStep < 6 && (
            <Link prefetch={false}
              href={CURRICULUM_STEPS[activeStep].href}
              className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-blue-700 dark:text-blue-400 font-semibold text-[11px] border border-[var(--border)] transition-colors"
            >
              <span>Next: {CURRICULUM_STEPS[activeStep].shortTitle}</span>
              <ChevronRight size={12} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
