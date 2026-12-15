import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function resolveVerifiedAdmin() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId || session.user.role !== "ADMIN") {
    return null;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true },
    });

    if (!user || user.role !== "ADMIN") {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await resolveVerifiedAdmin();

  if (!user) {
    redirect("/admin/login");
  }

  return user;
}

export async function requireAdminAction() {
  const user = await resolveVerifiedAdmin();

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

/**
 * Checks whether the current request belongs to an authenticated admin.
 * Replace `resolveVerifiedAdmin()` here if you swap out NextAuth for custom auth.
 */
export async function requireAdminApi() {
  return resolveVerifiedAdmin();
}
