"use client";

import { useLiquidReveal } from "@/lib/hooks/use-liquid-reveal";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useLiquidReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`lumora-reveal ${className}`}
      data-revealed="false"
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
