"use server";

import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { toActionState } from "@/features/shared/action-error";
import { revalidateContent } from "@/features/shared/revalidate";
import type { ActionState } from "@/features/shared/action-state";
import {
  parseSiteSettingFormData,
  siteSettingKeySchema,
  siteSettingSchema,
} from "./schema";

export async function upsertSiteSetting(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdminAction();

  try {
    const data = siteSettingSchema.parse(parseSiteSettingFormData(formData));
    await prisma.siteSetting.upsert({
      where: { key: data.key },
      update: { value: data.value },
      create: data,
    });
    revalidateContent("settings", ["/", "/admin", "/admin/settings"]);
    return {
      ok: true,
      message: `Setting "${data.key}" saved.`,
    };
  } catch (error) {
    return toActionState(error);
  }
}

export async function deleteSiteSetting(formData: FormData) {
  await requireAdminAction();
  const { key } = siteSettingKeySchema.parse({
    key: formData.get("key"),
  });
  await prisma.siteSetting.deleteMany({ where: { key } });
  revalidateContent("settings", ["/", "/admin", "/admin/settings"]);
}
