import { z } from "zod";
import { isSafeHttpOrUploadUrl } from "@/lib/security";

export const entityIdSchema = z
  .string()
  .trim()
  .min(1, "Missing item ID")
  .max(100, "Invalid item ID")
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid item ID format");

export const safeImageUrlSchema = z
  .string()
  .trim()
  .max(1000, "Image URL is too long")
  .refine(
    isSafeHttpOrUploadUrl,
    "Use an HTTPS image URL or an uploaded image",
  )
  .optional()
  .or(z.literal(""));
