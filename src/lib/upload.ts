"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { requireAdminAction } from "@/lib/auth-guard";
import { uploadSchema } from "@/features/uploads/schema";

type UploadResult =
  | { ok: true; url: string }
  | { ok: false; message: string };

function detectImageExtension(bytes: Uint8Array): "jpg" | "png" | "webp" | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "jpg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  return null;
}

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, message: "Authentication required." };
  }

  const parsed = uploadSchema.safeParse({
    file: formData.get("file"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid image",
    };
  }

  const file = parsed.data.file;
  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedExt = detectImageExtension(buffer);

  if (!detectedExt) {
    return {
      ok: false,
      message: "File content is not a valid JPEG, PNG, or WebP image.",
    };
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const body = new FormData();
    body.set("file", file);
    body.set("upload_preset", uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body,
      },
    );

    if (!response.ok) {
      console.error("Cloudinary upload failed", response.status);
      return { ok: false, message: "Unable to upload image." };
    }

    const result = (await response.json()) as { secure_url?: string };

    if (!result.secure_url) {
      return { ok: false, message: "Cloudinary returned no image URL." };
    }

    return { ok: true, url: result.secure_url };
  }

  try {
    const uploadDir = path.join(process.cwd(), ".uploads");
    await mkdir(uploadDir, { recursive: true });
    const filename = `${randomUUID()}.${detectedExt}`;
    await writeFile(path.join(uploadDir, filename), buffer, { flag: "wx" });

    return { ok: true, url: `/api/uploads/${filename}` };
  } catch (error) {
    console.error("Local image upload failed", error);
    return { ok: false, message: "Unable to save uploaded image." };
  }
}
