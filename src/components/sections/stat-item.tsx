"use client";

import type { Stat } from "@prisma/client";
import { Reveal } from "@/components/ui/reveal";
import { useCountUp } from "@/lib/hooks/use-count-up";

export function StatItem({ stat, index }: { stat: Stat; index: number }) {
  const { ref, value } = useCountUp<HTMLElement>(stat.value);

  return (
    <Reveal delay={(index % 4) * 80}>
      <article ref={ref} className="stat-item">
        <strong>
          {value}
          {stat.suffix}
        </strong>
        <span>{stat.label}</span>
      </article>
    </Reveal>
  );
}
