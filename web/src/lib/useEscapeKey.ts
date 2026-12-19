"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `onEscape` when Escape is pressed while `active` is true. Every dialog and
 * panel uses it so keyboard users can always dismiss what is on top (WCAG 2.1.2).
 */
export function useEscapeKey(active: boolean, onEscape: () => void) {
  const handlerRef = useRef(onEscape);
  handlerRef.current = onEscape;

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handlerRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);
}
