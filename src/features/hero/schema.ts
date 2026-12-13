import { z } from "zod";
import { entityIdSchema, safeImageUrlSchema } from "@/features/shared/validation";

export const heroSlideSchema = z.object({
  id: entityIdSchema.optional(),
  caption: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(140),
  imageUrl: safeImageUrlSchema,
  order: z.coerce.number().int().min(0).max(9999),
  active: z.boolean(),
});

export const heroSlideIdSchema = z.object({ id: entityIdSchema });
export const heroSlideMoveSchema = z.object({
  id: entityIdSchema,
  direction: z.enum(["up", "down"]),
});

export type HeroSlideInput = z.infer<typeof heroSlideSchema>;

export function parseHeroSlideFormData(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    caption: formData.get("caption"),
    title: formData.get("title"),
    imageUrl: formData.get("imageUrl") || "",
    order: formData.get("order"),
    active: formData.get("active") === "on",
  };
}
