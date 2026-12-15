export const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_CV_MIME_TYPE = "application/pdf";

// First 4 bytes must match "%PDF"
export function isPdfBuffer(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  );
}

export function sanitizeCvFileName(rawName: string): string {
  const baseName = rawName.split(/[/\\]/).pop() ?? "cv.pdf";
  const cleaned = baseName
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!cleaned) {
    return "cv.pdf";
  }

  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export function sanitizeHeaderFileName(fileName: string): {
  ascii: string;
  encoded: string;
} {
  const trimmed = fileName.trim() || "cv.pdf";
  const ascii =
    trimmed
      .replace(/["\\\r\n]/g, "")
      .replace(/[^\x20-\x7E]/g, "_")
      .trim() || "cv.pdf";

  return {
    ascii,
    encoded: encodeURIComponent(trimmed),
  };
}

export function validateCvMetadata(file: File): string | null {
  if (file.type !== ALLOWED_CV_MIME_TYPE) {
    return "Invalid file type. Only application/pdf files are allowed.";
  }

  if (file.size <= 0) {
    return "The selected PDF file is empty.";
  }

  if (file.size > MAX_CV_SIZE_BYTES) {
    return "File size exceeds the 5 MB limit.";
  }

  return null;
}

export function formatCvFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
