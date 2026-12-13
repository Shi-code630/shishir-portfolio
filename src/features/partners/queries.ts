import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getPartners = unstable_cache(
  () => prisma.partner.findMany({ orderBy: { order: "asc" } }),
  ["partners"],
  { tags: ["partners"], revalidate: 60 },
);

export const getAllPartners = unstable_cache(
  () => prisma.partner.findMany({ orderBy: { order: "asc" } }),
  ["all-partners"],
  { tags: ["partners"], revalidate: 60 },
);

export async function getPartnerById(id: string) {
  return prisma.partner.findUnique({ where: { id } });
}
