import { AdminEntityList } from "@/components/admin/admin-entity-list";
import { StatForm } from "@/features/stats/stat-form";
import { deleteStat, moveStat } from "@/features/stats/actions";
import { getAllStats, getStatById } from "@/features/stats/queries";

export const dynamic = "force-dynamic";

export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const [stats, stat] = await Promise.all([
    getAllStats(),
    id ? getStatById(id) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-semibold">
        {stat ? "Edit stat" : "Stats"}
      </h1>
      <StatForm stat={stat ?? undefined} />
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">All stats</h2>
        <AdminEntityList
          items={stats.map((item) => ({
            id: item.id,
            title: item.label,
            subtitle: `${item.value}${item.suffix ?? ""} · Order ${item.order}`,
          }))}
          editHref={(itemId) => `/admin/stats?id=${itemId}`}
          deleteAction={deleteStat}
          moveAction={moveStat}
          emptyMessage="No stats yet."
        />
      </section>
    </div>
  );
}
