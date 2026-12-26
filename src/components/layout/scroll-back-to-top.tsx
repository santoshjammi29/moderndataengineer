"use client";

import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function ScrollBackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let ticking = false;

    const checkScroll = () => {
      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;

      setIsVisible(currentScroll > 260);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(checkScroll);
        ticking = true;
      }
    };

    // Initial check
    checkScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      title="Scroll back to top"
      className={cn(
        "fixed z-40 bottom-20 right-4 md:bottom-24 md:right-6 lg:bottom-[96px] lg:right-8 flex items-center justify-center w-11 h-11 rounded-full",
        "mineral-surface text-[var(--foreground)] transition-[opacity,transform,background-color,border-color,color,box-shadow] duration-200 ease-out",
        "hover:bg-[var(--surface-2)] hover:border-[var(--border-hover)]",
        "e-ink:bg-white e-ink:text-[#111111] e-ink:border-[#111111]",
        "focus-visible:outline-2 focus-visible:outline-[var(--mineral-ring)] focus-visible:outline-offset-2",
        "hover:scale-105 active:scale-95 active:translate-y-0.5",
        isVisible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      )}
    >
      <ArrowUp size={18} className="stroke-[2.5]" aria-hidden="true" />
    </button>
  );
}
