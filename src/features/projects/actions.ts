"use server";

import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { ZodError } from "zod";
import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { revalidateContent } from "@/features/shared/revalidate";
import { moveOrderedItem } from "@/features/shared/move-ordered";
import {
  parseProjectFormData,
  projectIdSchema,
  projectMoveSchema,
  projectSchema,
} from "./schema";
import type { ActionState } from "@/features/shared/action-state";

function actionError(error: unknown): ActionState {
  if (error instanceof ZodError) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: error.flatten().fieldErrors,
    };
  }

  if (
    error instanceof PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return {
      ok: false,
      message: "A project with that slug already exists.",
    };
  }

  console.error("Project action failed", error);
  return {
    ok: false,
    message: "Unable to save the project. Please try again.",
  };
}

export async function upsertProject(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminAction();

  try {
    const data = projectSchema.parse(parseProjectFormData(formData));
    const { id, ...rest } = data;
    const normalized = {
      ...rest,
      imageUrl: rest.imageUrl || null,
    };

    if (id) {
      await prisma.project.update({
        where: { id },
        data: normalized,
      });
    } else {
      await prisma.project.create({ data: normalized });
    }

    revalidateContent("projects", ["/", "/admin", "/admin/projects"]);
    return {
      ok: true,
      message: id ? "Project updated." : "Project created.",
    };
  } catch (error) {
    return actionError(error);
  }
}

export async function deleteProject(formData: FormData) {
  await requireAdminAction();

  const { id } = projectIdSchema.parse({
    id: formData.get("id"),
  });

  await prisma.project.deleteMany({ where: { id } });
  revalidateContent("projects", ["/", "/admin", "/admin/projects"]);
}

export async function toggleProjectPublished(formData: FormData) {
  await requireAdminAction();

  const { id } = projectIdSchema.parse({
    id: formData.get("id"),
  });
  const project = await prisma.project.findUnique({
    where: { id },
    select: { published: true },
  });

  if (!project) {
    return;
  }

  await prisma.project.update({
    where: { id },
    data: { published: !project.published },
  });
  revalidateContent("projects", ["/", "/admin", "/admin/projects"]);
}

export async function moveProject(formData: FormData) {
  await requireAdminAction();

  const { id, direction } = projectMoveSchema.parse({
    id: formData.get("id"),
    direction: formData.get("direction"),
  });

  await moveOrderedItem(
    id,
    direction,
    () =>
      prisma.project.findMany({
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: { id: true, order: true },
      }),
    async (updates) => {
      await prisma.$transaction(
        updates.map((item) =>
          prisma.project.update({
            where: { id: item.id },
            data: { order: item.order },
          }),
        ),
      );
    },
  );

  revalidateContent("projects", ["/", "/admin", "/admin/projects"]);
}
