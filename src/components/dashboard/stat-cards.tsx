"use client";

import { CONTENT_COUNTS, formatContentCount } from "@/data/content-counts";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { m, useInView } from "framer-motion";
import { BookOpen, MessageSquare, FileCode2, Zap, Layers, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number;
  suffix: string;
  icon: React.ElementType;
  href: string;
  accent: "green" | "orange" | "amber" | "indigo" | "purple" | "sky";
}

const colorMap = {
  green: "text-green-400 bg-green-900/30 border-green-800/50 dark:text-green-400 dark:bg-green-900/30 dark:border-green-800/50 [.light_&]:text-green-700 [.light_&]:bg-green-100 [.light_&]:border-green-200",
  orange: "text-orange-400 bg-orange-900/30 border-orange-800/50 dark:text-orange-400 dark:bg-orange-900/30 dark:border-orange-800/50 [.light_&]:text-orange-800 [.light_&]:bg-orange-100 [.light_&]:border-orange-200",
  amber: "text-amber-400 bg-amber-900/30 border-amber-800/50 dark:text-amber-400 dark:bg-amber-900/30 dark:border-amber-800/50 [.light_&]:text-amber-800 [.light_&]:bg-amber-100 [.light_&]:border-amber-200",
  indigo: "text-indigo-400 bg-indigo-900/30 border-indigo-800/50 dark:text-indigo-400 dark:bg-indigo-900/30 dark:border-indigo-800/50 [.light_&]:text-indigo-700 [.light_&]:bg-indigo-100 [.light_&]:border-indigo-200",
  purple: "text-purple-400 bg-purple-900/30 border-purple-800/50 dark:text-purple-400 dark:bg-purple-900/30 dark:border-purple-800/50 [.light_&]:text-purple-700 [.light_&]:bg-purple-100 [.light_&]:border-purple-200",
  sky: "text-sky-400 bg-sky-900/30 border-sky-800/50 dark:text-sky-400 dark:bg-sky-900/30 dark:border-sky-800/50 [.light_&]:text-sky-700 [.light_&]:bg-sky-100 [.light_&]:border-sky-200",
};

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px" });
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    if (!isInView) return;

    let startTime: number | null = null;
    let animationFrameId: number;
    const duration = 1000;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(easeOut * value));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue.toLocaleString()}{suffix}
    </span>
  );
}

export function StatCards() {
  const stats: StatCardProps[] = [
    { title: "Core Concepts", value: CONTENT_COUNTS.concepts, suffix: "", icon: BookOpen, href: "/concepts", accent: "green" },
    { title: "Interview Q&As", value: CONTENT_COUNTS.qa, suffix: "", icon: MessageSquare, href: "/qa-prep", accent: "orange" },
    { title: "Coding Sheets", value: CONTENT_COUNTS.codeDrills, suffix: "", icon: FileCode2, href: "/code-practice", accent: "amber" },
    { title: "Spark Engine", value: 85, suffix: "+", icon: Zap, href: "/spark-engine", accent: "indigo" },
    { title: "Arch Scenarios", value: CONTENT_COUNTS.scenarios, suffix: "", icon: Layers, href: "/architecture", accent: "purple" },
    { title: "GCC Firms", value: CONTENT_COUNTS.companyProfiles, suffix: "", icon: Building2, href: "/company-research", accent: "sky" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <Link prefetch={false} key={stat.title} href={stat.href} className="block group">
            <m.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)] hover:border-[var(--border-hover)] p-3 sm:p-3.5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
            >
              <div className={cn("mb-2.5 inline-flex rounded-lg p-2 border", colorMap[stat.accent])}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <div className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)]">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs font-medium text-[var(--muted-foreground)]">
                  {stat.title}
                </div>
              </div>
            </m.div>
          </Link>
        );
      })}
    </div>
  );
}
