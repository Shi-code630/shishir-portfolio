import { z } from "zod";
import type { Prisma } from "@prisma/client";

function isJsonValue(value: unknown): value is Prisma.InputJsonValue {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return true;
  }

  if (Array.isArray(value)) {
    return value.every(
      (item) => item === null || isJsonValue(item),
    );
  }

  if (value && typeof value === "object") {
    return Object.values(value).every(
      (item) => item === null || isJsonValue(item),
    );
  }

  return false;
}

const jsonValueSchema = z.custom<Prisma.InputJsonValue>(
  isJsonValue,
  "Enter a valid JSON value",
);

export const siteSettingSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[A-Za-z][A-Za-z0-9]*$/, "Use letters and numbers only"),
  value: jsonValueSchema,
});

export const siteSettingKeySchema = z.object({
  key: z.string().min(2).max(80),
});

export type SiteSettingInput = z.infer<typeof siteSettingSchema>;

export function parseSiteSettingFormData(formData: FormData) {
  const rawValue = String(formData.get("value") ?? "");
  let value: unknown = rawValue;

  try {
    value = JSON.parse(rawValue);
  } catch {
    value = rawValue;
  }

  return {
    key: formData.get("key"),
    value,
  };
}
