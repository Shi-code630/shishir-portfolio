import { z } from "zod";
import { entityIdSchema } from "@/features/shared/validation";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(254),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000),
  website: z.string().max(200).optional(),
});

export const contactStatusSchema = z.object({
  id: entityIdSchema,
  status: z.enum(["NEW", "READ", "REPLIED"]),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function parseContactFormData(formData: FormData) {
  return {
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
    website: String(formData.get("website") ?? ""),
  };
}
