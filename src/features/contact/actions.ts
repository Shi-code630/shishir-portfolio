"use server";

import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guard";
import { toActionState } from "@/features/shared/action-error";
import { revalidateContent } from "@/features/shared/revalidate";
import type { ActionState } from "@/features/shared/action-state";
import { getClientIp, RateLimiter } from "@/lib/rate-limit";
import { entityIdSchema } from "@/features/shared/validation";
import {
  contactSchema,
  contactStatusSchema,
  parseContactFormData,
} from "./schema";

const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const MAX_CONTACT_ATTEMPTS = 5;
const emailRateLimiter = new RateLimiter(MAX_CONTACT_ATTEMPTS, CONTACT_WINDOW_MS);
const ipRateLimiter = new RateLimiter(MAX_CONTACT_ATTEMPTS * 2, CONTACT_WINDOW_MS);

export async function createContactRequest(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const parsed = contactSchema.parse(parseContactFormData(formData));

    // Honeypot triggered by automated spam bots: pretend success without storing.
    if (parsed.website && parsed.website.trim().length > 0) {
      return {
        ok: true,
        message: "Thanks. Your request has been received.",
      };
    }

    const email = parsed.email.toLowerCase();
    const ip = await getClientIp();
    const ipKey = `contact-ip:${ip}`;
    const emailKey = `contact-email:${email}`;

    if (ipRateLimiter.isLimited(ipKey) || emailRateLimiter.isLimited(emailKey)) {
      return {
        ok: false,
        message: "Too many requests. Please try again later.",
      };
    }

    ipRateLimiter.recordFailure(ipKey);
    emailRateLimiter.recordFailure(emailKey);

    await prisma.contactRequest.create({
      data: {
        name: parsed.name,
        email,
        message: parsed.message,
      },
    });
    revalidateContent("contact", ["/admin", "/admin/inbox"]);

    return {
      ok: true,
      message: "Thanks. Your request has been received.",
    };
  } catch (error) {
    return toActionState(error);
  }
}

export async function updateContactStatus(formData: FormData) {
  await requireAdminAction();
  const data = contactStatusSchema.parse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  await prisma.contactRequest.updateMany({
    where: { id: data.id },
    data: { status: data.status },
  });
  revalidateContent("contact", ["/admin", "/admin/inbox"]);
}

export async function deleteContactRequest(formData: FormData) {
  await requireAdminAction();
  const id = entityIdSchema.parse(formData.get("id"));
  await prisma.contactRequest.deleteMany({ where: { id } });
  revalidateContent("contact", ["/admin", "/admin/inbox"]);
}
