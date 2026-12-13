"use client";

import { useState, type ChangeEvent } from "react";
import { uploadImage } from "@/lib/upload";
import { uploadSchema } from "@/features/uploads/schema";

type ImageUploadFieldProps = {
  name: string;
  defaultValue?: string;
  label?: string;
};

export function ImageUploadField({
  name,
  defaultValue = "",
  label = "Image",
}: ImageUploadFieldProps) {
  const [url, setUrl] = useState(defaultValue);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setMessage("");

    if (!file) {
      return;
    }

    const parsed = uploadSchema.safeParse({ file });

    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Invalid image");
      return;
    }

    setPending(true);
    try {
      const formData = new FormData();
      formData.set("file", parsed.data.file);
      const result = await uploadImage(formData);

      if (result.ok) {
        setUrl(result.url);
      } else {
        setMessage(result.message);
      }
    } catch {
      setMessage("Unable to upload image.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium" htmlFor={`${name}-url`}>
          {label} URL (HTTPS or uploaded)
          <input
            id={`${name}-url`}
            name={name}
            type="text"
            value={url}
            onChange={(event) => setUrl(event.currentTarget.value)}
            placeholder="https://images.unsplash.com/..."
            className="rounded-lg border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-zinc-950"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium" htmlFor={`${name}-file`}>
          Or upload file (JPEG, PNG, WebP · max 5 MB)
          <input
            id={`${name}-file`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            disabled={pending}
            className="rounded-lg border border-dashed border-zinc-300 px-3 py-2.5 text-sm text-zinc-700 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-950 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
          />
        </label>
      </div>
      {pending ? (
        <p className="text-xs text-zinc-500">Uploading image…</p>
      ) : null}
      {url ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="Preview"
            className="h-14 w-20 rounded-md border border-zinc-200 object-cover"
          />
          <button
            type="button"
            onClick={() => setUrl("")}
            className="text-xs text-zinc-600 underline hover:text-zinc-950"
          >
            Clear image
          </button>
        </div>
      ) : null}
      {message ? (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      ) : null}
    </div>
  );
}
