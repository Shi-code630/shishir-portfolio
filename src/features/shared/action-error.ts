import { ZodError } from "zod";
import type { ActionState } from "./action-state";

export function toActionState(error: unknown): ActionState {
  if (error instanceof ZodError) {
    return {
      ok: false,
      message: "Please correct the highlighted fields.",
      fieldErrors: error.flatten().fieldErrors,
    };
  }

  console.error("Admin action failed", error);
  return {
    ok: false,
    message: "Unable to save this item. Please try again.",
  };
}
