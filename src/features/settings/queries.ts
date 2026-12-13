import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getSiteSettings = unstable_cache(
  () => prisma.siteSetting.findMany({ orderBy: { key: "asc" } }),
  ["site-settings"],
  { tags: ["settings"], revalidate: 60 },
);

export async function getSiteSettingByKey(key: string) {
  return prisma.siteSetting.findUnique({ where: { key } });
}
