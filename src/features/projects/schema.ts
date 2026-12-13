import { z } from "zod";
import { entityIdSchema, safeImageUrlSchema } from "@/features/shared/validation";

export const projectSchema = z.object({
  id: entityIdSchema.optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80),
  year: z.coerce.number().int().min(2000).max(2100),
  description: z.string().trim().min(10).max(300),
  tags: z.array(z.string().trim().min(1).max(30)).max(6),
  imageUrl: safeImageUrlSchema,
  published: z.boolean(),
  order: z.coerce.number().int().min(0).max(9999),
});

export const projectIdSchema = z.object({
  id: entityIdSchema,
});

export const projectMoveSchema = z.object({
  id: entityIdSchema,
  direction: z.enum(["up", "down"]),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export function parseProjectFormData(formData: FormData) {
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    id: formData.get("id") || undefined,
    slug: formData.get("slug"),
    name: formData.get("name"),
    category: formData.get("category"),
    year: formData.get("year"),
    description: formData.get("description"),
    tags,
    imageUrl: formData.get("imageUrl") || "",
    published: formData.get("published") === "on",
    order: formData.get("order"),
  };
}
