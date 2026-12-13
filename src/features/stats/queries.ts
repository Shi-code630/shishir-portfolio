import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getStats = unstable_cache(
  () => prisma.stat.findMany({ orderBy: { order: "asc" } }),
  ["stats"],
  { tags: ["stats"], revalidate: 60 },
);

export const getAllStats = unstable_cache(
  () => prisma.stat.findMany({ orderBy: { order: "asc" } }),
  ["all-stats"],
  { tags: ["stats"], revalidate: 60 },
);

export async function getStatById(id: string) {
  return prisma.stat.findUnique({ where: { id } });
}
