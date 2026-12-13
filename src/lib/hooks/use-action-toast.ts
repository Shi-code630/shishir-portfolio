"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/toast-provider";
import type { ActionState } from "@/features/shared/action-state";

export function useActionToast(state: ActionState) {
  const showToast = useToast();

  useEffect(() => {
    if (state.message) {
      showToast(state.message, state.ok ? "success" : "error");
    }
  }, [showToast, state.message, state.ok]);
}
