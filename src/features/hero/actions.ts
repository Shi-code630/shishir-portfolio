"use server";

import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { toActionState } from "@/features/shared/action-error";
import { revalidateContent } from "@/features/shared/revalidate";
import { moveOrderedItem } from "@/features/shared/move-ordered";
import type { ActionState } from "@/features/shared/action-state";
import {
  heroSlideIdSchema,
  heroSlideMoveSchema,
  heroSlideSchema,
  parseHeroSlideFormData,
} from "./schema";

export async function upsertHeroSlide(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminAction();

  try {
    const data = heroSlideSchema.parse(parseHeroSlideFormData(formData));
    const { id, ...rest } = data;
    const normalized = { ...rest, imageUrl: rest.imageUrl || null };

    if (id) {
      await prisma.heroSlide.update({ where: { id }, data: normalized });
    } else {
      await prisma.heroSlide.create({ data: normalized });
    }

    revalidateContent("hero", ["/", "/admin", "/admin/hero"]);
    return {
      ok: true,
      message: id ? "Hero slide updated." : "Hero slide created.",
    };
  } catch (error) {
    return toActionState(error);
  }
}

export async function deleteHeroSlide(formData: FormData) {
  await requireAdminAction();
  const { id } = heroSlideIdSchema.parse({ id: formData.get("id") });
  await prisma.heroSlide.deleteMany({ where: { id } });
  revalidateContent("hero", ["/", "/admin", "/admin/hero"]);
}

export async function toggleHeroSlide(formData: FormData) {
  await requireAdminAction();
  const { id } = heroSlideIdSchema.parse({ id: formData.get("id") });
  const slide = await prisma.heroSlide.findUnique({
    where: { id },
    select: { active: true },
  });

  if (!slide) {
    return;
  }

  await prisma.heroSlide.update({
    where: { id },
    data: { active: !slide.active },
  });
  revalidateContent("hero", ["/", "/admin", "/admin/hero"]);
}

export async function moveHeroSlide(formData: FormData) {
  await requireAdminAction();
  const { id, direction } = heroSlideMoveSchema.parse({
    id: formData.get("id"),
    direction: formData.get("direction"),
  });

  await moveOrderedItem(
    id,
    direction,
    () =>
      prisma.heroSlide.findMany({
        orderBy: [{ order: "asc" }, { id: "asc" }],
        select: { id: true, order: true },
      }),
    async (updates) => {
      await prisma.$transaction(
        updates.map((item) =>
          prisma.heroSlide.update({
            where: { id: item.id },
            data: { order: item.order },
          }),
        ),
      );
    },
  );
  revalidateContent("hero", ["/", "/admin", "/admin/hero"]);
}
