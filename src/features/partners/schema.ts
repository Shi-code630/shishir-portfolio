import { z } from "zod";
import { entityIdSchema } from "@/features/shared/validation";

export const partnerSchema = z.object({
  id: entityIdSchema.optional(),
  name: z.string().trim().min(2).max(100),
  order: z.coerce.number().int().min(0).max(9999),
});

export const partnerIdSchema = z.object({ id: entityIdSchema });
export const partnerMoveSchema = z.object({
  id: entityIdSchema,
  direction: z.enum(["up", "down"]),
});

export type PartnerInput = z.infer<typeof partnerSchema>;

export function parsePartnerFormData(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    order: formData.get("order"),
  };
}
