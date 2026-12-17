"use server";

import { redirect } from "next/navigation";
import { neonAuth } from "@/lib/neon-auth/server";

export type SignUpState = {
  error?: string;
};

export async function signUpWithEmail(
  _previousState: SignUpState | null,
  formData: FormData,
): Promise<SignUpState> {
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return { error: "Name, email, and password are required." };
  }

  const { error } = await neonAuth.signUp.email({
    name: name.trim(),
    email: email.trim(),
    password,
  });

  if (error) {
    return {
      error: error.message || "Unable to create your account.",
    };
  }

  redirect("/auth/sign-up?created=1");
}
