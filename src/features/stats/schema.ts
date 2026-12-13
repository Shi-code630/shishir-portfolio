import { z } from "zod";
import { entityIdSchema } from "@/features/shared/validation";

export const statSchema = z.object({
  id: entityIdSchema.optional(),
  value: z.coerce.number().int().min(0).max(999999),
  suffix: z.string().trim().max(10).optional(),
  label: z.string().trim().min(2).max(80),
  order: z.coerce.number().int().min(0).max(9999),
});

export const statIdSchema = z.object({ id: entityIdSchema });
export const statMoveSchema = z.object({
  id: entityIdSchema,
  direction: z.enum(["up", "down"]),
});

export type StatInput = z.infer<typeof statSchema>;

export function parseStatFormData(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    value: formData.get("value"),
    suffix: formData.get("suffix") || undefined,
    label: formData.get("label"),
    order: formData.get("order"),
  };
}
