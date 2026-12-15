"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { formatCvFileSize, validateCvMetadata } from "@/features/cv/schema";

type ActiveCvMeta = {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

export default function AdminCvPage() {
  const [activeCv, setActiveCv] = useState<ActiveCvMeta | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchActiveCv = useCallback(async () => {
    setLoadingMeta(true);
    try {
      const response = await fetch("/api/admin/cv", { cache: "no-store" });
      const payload = (await response.json().catch(() => ({}))) as {
        cv?: ActiveCvMeta | null;
        error?: string;
      };

      if (!response.ok) {
        setError(payload.error || "Unable to load current CV.");
        return;
      }

      setActiveCv(payload.cv ?? null);
    } catch {
      setError("Network error while loading active CV.");
    } finally {
      setLoadingMeta(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveCv();
  }, [fetchActiveCv]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccess(null);

    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validationError = validateCvMetadata(file);
    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedFile) {
      setError("Please select a PDF file to upload.");
      return;
    }

    const validationError = validateCvMetadata(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.set("file", selectedFile);

      const response = await fetch("/api/admin/cv", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        id?: string;
        fileName?: string;
        error?: string;
      };

      if (!response.ok || !payload.id) {
        setError(payload.error || "Unable to upload CV.");
        return;
      }

      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      setSuccess(`Uploaded "${payload.fileName ?? "CV"}" and set as active.`);
      await fetchActiveCv();
    } catch {
      setError("Network error while uploading CV. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete() {
    if (!activeCv || deleting) {
      return;
    }

    setError(null);
    setSuccess(null);
    setDeleting(true);

    try {
      const response = await fetch(
        `/api/admin/cv?id=${encodeURIComponent(activeCv.id)}`,
        { method: "DELETE" },
      );

      const payload = (await response.json().catch(() => ({}))) as {
        deleted?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.deleted) {
        setError(payload.error || "Unable to delete active CV.");
        return;
      }

      setSuccess("Active CV deleted.");
      await fetchActiveCv();
    } catch {
      setError("Network error while deleting CV. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  const formattedDate = activeCv
    ? new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(activeCv.createdAt))
    : null;

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
          Resume &amp; CV
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Manage CV</h1>
      </header>

      <div className="grid gap-8">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-zinc-950">Current Active CV</h2>

          {loadingMeta ? (
            <p className="mt-3 text-sm text-zinc-500">Loading active CV…</p>
          ) : activeCv ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="min-w-0">
                <p className="truncate text-base font-medium text-zinc-950">
                  {activeCv.fileName}
                </p>
                <p className="mt-1 text-sm text-zinc-600">
                  Uploaded {formattedDate} · {formatCvFileSize(activeCv.size)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/api/cv"
                  download
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100"
                >
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting || uploading}
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? "Deleting…" : "Delete CV"}
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-600">
              No active CV uploaded yet. The public &ldquo;Download CV&rdquo;
              button is currently hidden.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-zinc-950">
            {activeCv ? "Replace Active CV" : "Upload New CV"}
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            PDF only (max 5 MB). Stored directly in PostgreSQL. Uploading a new
            CV automatically deactivates previous versions.
          </p>

          <form onSubmit={handleUpload} className="mt-5 grid gap-4">
            <div>
              <label
                htmlFor="cv-file"
                className="block text-sm font-medium text-zinc-800"
              >
                CV PDF File
              </label>
              <input
                ref={inputRef}
                id="cv-file"
                name="file"
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                disabled={uploading || deleting}
                className="mt-2 block w-full cursor-pointer rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#171717] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-800"
              />
              {selectedFile ? (
                <p className="mt-2 text-xs text-zinc-600">
                  Selected: {selectedFile.name} ({formatCvFileSize(selectedFile.size)})
                </p>
              ) : null}
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </p>
            ) : null}

            {success ? (
              <p
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
              >
                {success}
              </p>
            ) : null}

            <div>
              <button
                type="submit"
                disabled={uploading || deleting || !selectedFile}
                className="inline-flex items-center justify-center rounded-lg bg-[#E5FF00] px-5 py-2.5 text-sm font-semibold text-[#171717] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading
                  ? "Uploading…"
                  : activeCv
                    ? "Replace CV"
                    : "Upload CV"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
