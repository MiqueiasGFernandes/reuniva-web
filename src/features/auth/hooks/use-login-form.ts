"use client";

import { useActionState, useState } from "react";
import { loginAction } from "../actions/login-action";
import type { LoginActionState } from "../actions/login-action";

const initialLoginState: LoginActionState = { status: "idle", submission: 0 };

export function useLoginForm() {
  const [state, action, isPending] = useActionState(loginAction, initialLoginState);
  const [showPassword, setShowPassword] = useState(false);

  function togglePasswordVisibility() {
    setShowPassword((current) => !current);
  }

  return { state, action, isPending, showPassword, togglePasswordVisibility } as const;
}
