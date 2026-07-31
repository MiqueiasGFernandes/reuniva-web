"use client";

import { useActionState, useEffect } from "react";
import {
  requestPasswordResetAction,
  type RequestPasswordResetActionState,
} from "../actions/password-recovery-actions";

const initialState: RequestPasswordResetActionState = { status: "idle" };

export function useRequestPasswordResetForm() {
  const [state, action, isPending] = useActionState(requestPasswordResetAction, initialState);

  useEffect(() => {
    if (state.status !== "success") return;
    document.getElementById("password-recovery-status-title")?.focus({ preventScroll: true });
  }, [state.status]);

  return { state, action, isPending } as const;
}
