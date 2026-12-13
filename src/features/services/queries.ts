import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getPublishedServices = unstable_cache(
  () =>
    prisma.service.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    }),
  ["published-services"],
  { tags: ["services"], revalidate: 60 },
);

export const getAllServices = unstable_cache(
  () => prisma.service.findMany({ orderBy: { order: "asc" } }),
  ["all-services"],
  { tags: ["services"], revalidate: 60 },
);

export async function getServiceById(id: string) {
  return prisma.service.findUnique({ where: { id } });
}
