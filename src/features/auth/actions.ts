"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { loginSchema } from "./schema";

export async function loginAction(input: {
  email: string;
  password: string;
}) {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid login details",
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email.trim(),
      password: parsed.data.password,
      redirect: false,
      redirectTo: "/admin",
    });

    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "Invalid email or password (or rate limit reached).",
      };
    }

    throw error;
  }
}
