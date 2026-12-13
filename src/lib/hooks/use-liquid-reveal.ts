"use client";

import { useEffect, useRef } from "react";
import { createRevealObserver } from "@/lib/animation/reveal";

export function useLiquidReveal<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || !enabled) {
      return;
    }

    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      const frame = requestAnimationFrame(() => {
        element.setAttribute("data-revealed", "true");
      });
      return () => cancelAnimationFrame(frame);
    }

    const observer = createRevealObserver((target) => {
      target.setAttribute("data-revealed", "true");
    });

    if (!observer) {
      element.setAttribute("data-revealed", "true");
      return;
    }

    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled]);

  return ref;
}
