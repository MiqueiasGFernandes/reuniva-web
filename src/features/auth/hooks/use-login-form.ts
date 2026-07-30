"use client";

import { useActionState, useState } from "react";
import {
  initialLoginState,
  loginAction,
} from "../actions/login-action";

export function useLoginForm() {
  const [state, action, isPending] = useActionState(loginAction, initialLoginState);
  const [showPassword, setShowPassword] = useState(false);

  function togglePasswordVisibility() {
    setShowPassword((current) => !current);
  }

  return { state, action, isPending, showPassword, togglePasswordVisibility } as const;
}
