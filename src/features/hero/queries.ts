import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getActiveHeroSlides = unstable_cache(
  () =>
    prisma.heroSlide.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    }),
  ["active-hero-slides"],
  { tags: ["hero"], revalidate: 60 },
);

export const getAllHeroSlides = unstable_cache(
  () => prisma.heroSlide.findMany({ orderBy: { order: "asc" } }),
  ["all-hero-slides"],
  { tags: ["hero"], revalidate: 60 },
);

export async function getHeroSlideById(id: string) {
  return prisma.heroSlide.findUnique({ where: { id } });
}
