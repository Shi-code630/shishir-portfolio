import { z } from "zod";

export const uploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine(
      (file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type),
      "Use a JPEG, PNG, or WebP image",
    )
    .refine((file) => file.size <= 5 * 1024 * 1024, "Image must be 5 MB or less"),
});

export type UploadInput = z.infer<typeof uploadSchema>;
