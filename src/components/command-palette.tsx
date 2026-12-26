"use client";

import React, { useState, useEffect, Suspense, lazy } from "react";
import { CommandPaletteModal as SyncModal } from "./command-palette-modal";

export type { CommandCategory } from "./command-palette-modal";

const LazyModal = lazy(() =>
  import("./command-palette-modal").then((m) => ({ default: m.CommandPaletteModal }))
);

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);

  // Keyboard shortcut listener & custom event trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (
        e.key === "/" &&
        !isOpen &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          (e.target as HTMLElement)?.isContentEditable
        )
      ) {
        e.preventDefault();
        setIsOpen(true);
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleCustomOpen);
    };
  }, [isOpen]);

  const ModalComponent = process.env.NODE_ENV === "test" ? SyncModal : LazyModal;

  if (!isOpen) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <ModalComponent onClose={() => setIsOpen(false)} />
    </Suspense>
  );
}
