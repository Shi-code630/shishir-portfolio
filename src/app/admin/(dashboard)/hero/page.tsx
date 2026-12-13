import { AdminEntityList } from "@/components/admin/admin-entity-list";
import { HeroSlideForm } from "@/features/hero/hero-slide-form";
import {
  deleteHeroSlide,
  moveHeroSlide,
  toggleHeroSlide,
} from "@/features/hero/actions";
import {
  getAllHeroSlides,
  getHeroSlideById,
} from "@/features/hero/queries";

export const dynamic = "force-dynamic";

export default async function HeroPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const [slides, slide] = await Promise.all([
    getAllHeroSlides(),
    id ? getHeroSlideById(id) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-8 text-3xl font-semibold">
        {slide ? "Edit hero slide" : "Hero slides"}
      </h1>
      <HeroSlideForm slide={slide ?? undefined} />
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">All hero slides</h2>
        <AdminEntityList
          items={slides.map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: `${item.caption} · Order ${item.order}`,
            status: item.active ? "Active" : "Inactive",
          }))}
          editHref={(itemId) => `/admin/hero?id=${itemId}`}
          deleteAction={deleteHeroSlide}
          toggleAction={toggleHeroSlide}
          moveAction={moveHeroSlide}
          emptyMessage="No hero slides yet."
        />
      </section>
    </div>
  );
}
