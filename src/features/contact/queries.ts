import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const getContactRequests = unstable_cache(
  () =>
    prisma.contactRequest.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ["contact-requests"],
  { tags: ["contact"], revalidate: 60 },
);
