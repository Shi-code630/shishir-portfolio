"use client";

import { useEffect, useState } from "react";

type PageLoaderProps = {
  brandName: string;
  onComplete: () => void;
};

export function PageLoader({ brandName, onComplete }: PageLoaderProps) {
  const [phase, setPhase] = useState<"visible" | "exiting" | "done">("visible");

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      setPhase("done");
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, 650);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
      onComplete();
    }, 1300);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className="page-loader"
      data-exiting={phase === "exiting" ? "true" : "false"}
      role="status"
      aria-label={`Loading ${brandName}`}
    >
      <span className="page-loader-word">{brandName}</span>
    </div>
  );
}
