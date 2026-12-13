"use server";

import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { toActionState } from "@/features/shared/action-error";
import { revalidateContent } from "@/features/shared/revalidate";
import { moveOrderedItem } from "@/features/shared/move-ordered";
import type { ActionState } from "@/features/shared/action-state";
import {
  parseServiceFormData,
  serviceIdSchema,
  serviceMoveSchema,
  serviceSchema,
} from "./schema";

export async function upsertService(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminAction();

  try {
    const data = serviceSchema.parse(parseServiceFormData(formData));
    const { id, ...rest } = data;

    if (id) {
      await prisma.service.update({ where: { id }, data: rest });
    } else {
      await prisma.service.create({ data: rest });
    }

    revalidateContent("services", ["/", "/admin", "/admin/services"]);
    return {
      ok: true,
      message: id ? "Service updated." : "Service created.",
    };
  } catch (error) {
    return toActionState(error);
  }
}

export async function deleteService(formData: FormData) {
  await requireAdminAction();
  const { id } = serviceIdSchema.parse({ id: formData.get("id") });
  await prisma.service.deleteMany({ where: { id } });
  revalidateContent("services", ["/", "/admin", "/admin/services"]);
}

export async function toggleServicePublished(formData: FormData) {
  await requireAdminAction();
  const { id } = serviceIdSchema.parse({ id: formData.get("id") });
  const service = await prisma.service.findUnique({
    where: { id },
    select: { published: true },
  });

  if (!service) {
    return;
  }

  await prisma.service.update({
    where: { id },
    data: { published: !service.published },
  });
  revalidateContent("services", ["/", "/admin", "/admin/services"]);
}

export async function moveService(formData: FormData) {
  await requireAdminAction();
  const { id, direction } = serviceMoveSchema.parse({
    id: formData.get("id"),
    direction: formData.get("direction"),
  });

  await moveOrderedItem(
    id,
    direction,
    () =>
      prisma.service.findMany({
        orderBy: [{ order: "asc" }, { id: "asc" }],
        select: { id: true, order: true },
      }),
    async (updates) => {
      await prisma.$transaction(
        updates.map((item) =>
          prisma.service.update({
            where: { id: item.id },
            data: { order: item.order },
          }),
        ),
      );
    },
  );

  revalidateContent("services", ["/", "/admin", "/admin/services"]);
}
