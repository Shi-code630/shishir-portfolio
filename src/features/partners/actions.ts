"use server";

import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { toActionState } from "@/features/shared/action-error";
import { revalidateContent } from "@/features/shared/revalidate";
import { moveOrderedItem } from "@/features/shared/move-ordered";
import type { ActionState } from "@/features/shared/action-state";
import {
  parsePartnerFormData,
  partnerIdSchema,
  partnerMoveSchema,
  partnerSchema,
} from "./schema";

export async function upsertPartner(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminAction();

  try {
    const data = partnerSchema.parse(parsePartnerFormData(formData));
    const { id, ...rest } = data;

    if (id) {
      await prisma.partner.update({ where: { id }, data: rest });
    } else {
      await prisma.partner.create({ data: rest });
    }

    revalidateContent("partners", ["/", "/admin", "/admin/partners"]);
    return {
      ok: true,
      message: id ? "Partner updated." : "Partner created.",
    };
  } catch (error) {
    return toActionState(error);
  }
}

export async function deletePartner(formData: FormData) {
  await requireAdminAction();
  const { id } = partnerIdSchema.parse({ id: formData.get("id") });
  await prisma.partner.deleteMany({ where: { id } });
  revalidateContent("partners", ["/", "/admin", "/admin/partners"]);
}

export async function movePartner(formData: FormData) {
  await requireAdminAction();
  const { id, direction } = partnerMoveSchema.parse({
    id: formData.get("id"),
    direction: formData.get("direction"),
  });

  await moveOrderedItem(
    id,
    direction,
    () =>
      prisma.partner.findMany({
        orderBy: [{ order: "asc" }, { id: "asc" }],
        select: { id: true, order: true },
      }),
    async (updates) => {
      await prisma.$transaction(
        updates.map((item) =>
          prisma.partner.update({
            where: { id: item.id },
            data: { order: item.order },
          }),
        ),
      );
    },
  );
  revalidateContent("partners", ["/", "/admin", "/admin/partners"]);
}
