"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      anchors: true,
    });
    let frame = 0;

    function syncScrollLock() {
      if (document.body.style.overflow === "hidden") {
        lenis.stop();
      } else {
        lenis.start();
      }
    }

    syncScrollLock();

    const bodyObserver = new MutationObserver(syncScrollLock);
    bodyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });

    function raf(time: number) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    }

    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      bodyObserver.disconnect();
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
