export function safeAdminRedirect(
  candidate: string | null | undefined,
  fallback = "/admin",
): string {
  if (!candidate) {
    return fallback;
  }

  const trimmed = candidate.trim();

  if (
    trimmed.startsWith("/admin") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    trimmed !== "/admin/login" &&
    !trimmed.startsWith("/admin/login?")
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const path = `${parsed.pathname}${parsed.search}`;
    if (
      path.startsWith("/admin") &&
      path !== "/admin/login" &&
      !path.startsWith("/admin/login?")
    ) {
      return path;
    }
  } catch {
    // Ignore malformed URLs and return safe fallback.
  }

  return fallback;
}

export function isSafeHttpOrUploadUrl(value: string): boolean {
  if (!value) {
    return true;
  }

  if (value.startsWith("/api/uploads/") && !value.includes("..")) {
    return /^\/api\/uploads\/[a-zA-Z0-9._-]+$/.test(value);
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:") {
      return true;
    }
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeMailto(email: string | null | undefined): string | null {
  if (!email) {
    return null;
  }

  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return null;
  }

  return `mailto:${trimmed}`;
}

export function sanitizeTel(phone: string | null | undefined): string | null {
  if (!phone) {
    return null;
  }

  const cleaned = phone.trim().replace(/[^+\d()\-\s]/g, "");
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length < 5) {
    return null;
  }

  return `tel:${cleaned.replace(/\s+/g, "")}`;
}
