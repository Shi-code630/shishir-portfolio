"use client";

import { useEffect, useRef, useState } from "react";
import { springStep } from "@/lib/animation/spring";

export function useCountUp<T extends HTMLElement>(
  target: number,
  duration = 1400,
) {
  const ref = useRef<T>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => {
        setStarted(true);
        setValue(target);
      });
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (!started) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      return;
    }

    let frameId: number | null = null;
    const startedAt = performance.now();
    let state = { position: 0, velocity: 0 };
    let last = startedAt;
    let lastRendered = 0;

    function tick(now: number) {
      const elapsed = now - startedAt;
      const delta = Math.min((now - last) / 1000, 0.032);
      last = now;
      state = springStep(state, target, delta, 140, 20);

      const settled =
        Math.abs(target - state.position) < 0.05 &&
        Math.abs(state.velocity) < 0.05;

      if (settled || elapsed >= duration) {
        if (lastRendered !== target) {
          setValue(target);
        }
        return;
      }

      const clamped = Math.max(0, Math.min(target, Math.round(state.position)));
      if (clamped !== lastRendered) {
        lastRendered = clamped;
        setValue(clamped);
      }

      frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [duration, started, target]);

  return { ref, value };
}
