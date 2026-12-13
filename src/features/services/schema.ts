import { z } from "zod";
import { entityIdSchema } from "@/features/shared/validation";

export const serviceSchema = z.object({
  id: entityIdSchema.optional(),
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(300),
  order: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const serviceIdSchema = z.object({
  id: entityIdSchema,
});

export const serviceMoveSchema = z.object({
  id: entityIdSchema,
  direction: z.enum(["up", "down"]),
});

export type ServiceInput = z.infer<typeof serviceSchema>;

export function parseServiceFormData(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    description: formData.get("description"),
    order: formData.get("order"),
    published: formData.get("published") === "on",
  };
}
