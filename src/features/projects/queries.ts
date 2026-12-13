import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getPublishedProjects = unstable_cache(
  () =>
    prisma.project.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
  ["published-projects"],
  { tags: ["projects"], revalidate: 60 },
);

export const getAllProjects = unstable_cache(
  () =>
    prisma.project.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
  ["all-projects"],
  { tags: ["projects"], revalidate: 60 },
);

export async function getProjectById(id: string) {
  return prisma.project.findUnique({ where: { id } });
}
