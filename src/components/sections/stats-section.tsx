import type { Stat } from "@prisma/client";
import { StatItem } from "./stat-item";

export function StatsSection({
  stats,
  settings,
}: {
  stats: Stat[];
  settings: Record<string, string>;
}) {
  if (stats.length === 0) {
    return (
      <section className="lumora-section" id="stats">
        <p className="empty-state">No stats are configured.</p>
      </section>
    );
  }

  return (
    <section
      className="lumora-section stats-section"
      id="stats"
      aria-label={settings.statsLabel || "Key metrics"}
    >
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <StatItem key={stat.id} stat={stat} index={index} />
        ))}
      </div>
    </section>
  );
}
