"use server";

import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { toActionState } from "@/features/shared/action-error";
import { revalidateContent } from "@/features/shared/revalidate";
import { moveOrderedItem } from "@/features/shared/move-ordered";
import type { ActionState } from "@/features/shared/action-state";
import {
  parseStatFormData,
  statIdSchema,
  statMoveSchema,
  statSchema,
} from "./schema";

export async function upsertStat(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminAction();

  try {
    const data = statSchema.parse(parseStatFormData(formData));
    const { id, ...rest } = data;
    const normalized = { ...rest, suffix: rest.suffix || null };

    if (id) {
      await prisma.stat.update({ where: { id }, data: normalized });
    } else {
      await prisma.stat.create({ data: normalized });
    }

    revalidateContent("stats", ["/", "/admin", "/admin/stats"]);
    return {
      ok: true,
      message: id ? "Stat updated." : "Stat created.",
    };
  } catch (error) {
    return toActionState(error);
  }
}

export async function deleteStat(formData: FormData) {
  await requireAdminAction();
  const { id } = statIdSchema.parse({ id: formData.get("id") });
  await prisma.stat.deleteMany({ where: { id } });
  revalidateContent("stats", ["/", "/admin", "/admin/stats"]);
}

export async function moveStat(formData: FormData) {
  await requireAdminAction();
  const { id, direction } = statMoveSchema.parse({
    id: formData.get("id"),
    direction: formData.get("direction"),
  });

  await moveOrderedItem(
    id,
    direction,
    () =>
      prisma.stat.findMany({
        orderBy: [{ order: "asc" }, { id: "asc" }],
        select: { id: true, order: true },
      }),
    async (updates) => {
      await prisma.$transaction(
        updates.map((item) =>
          prisma.stat.update({
            where: { id: item.id },
            data: { order: item.order },
          }),
        ),
      );
    },
  );
  revalidateContent("stats", ["/", "/admin", "/admin/stats"]);
}
