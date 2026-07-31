"use client";

import { useActionState, useEffect, useState } from "react";
import {
  resetPasswordAction,
  type ResetPasswordActionState,
} from "../actions/password-recovery-actions";

const initialState: ResetPasswordActionState = { status: "idle" };

export function useResetPasswordForm() {
  const [state, action, isPending] = useActionState(resetPasswordAction, initialState);
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);

  useEffect(() => {
    if (state.status !== "success") return;
    document.getElementById("password-reset-status-title")?.focus({ preventScroll: true });
  }, [state.status]);

  return {
    state,
    action,
    isPending,
    newPasswordVisible,
    confirmationVisible,
    toggleNewPassword: () => setNewPasswordVisible((visible) => !visible),
    toggleConfirmation: () => setConfirmationVisible((visible) => !visible),
  } as const;
}
