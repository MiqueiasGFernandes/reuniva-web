"use server";

import { getReunivaApiBaseUrl } from "@/config/reuniva-api";
import { readTurnstileToken } from "@/features/security/turnstile-token";
import {
  validatePasswordRecoveryEmail,
  validatePasswordResetInput,
  type PasswordRecoveryEmailFieldErrors,
  type PasswordResetFieldErrors,
} from "../schemas/password-recovery-schema";
import { requestPasswordReset } from "../services/request-password-reset";
import { resetPassword } from "../services/reset-password";

export type RequestPasswordResetActionState = Readonly<{
  status: "idle" | "error" | "success";
  message?: string;
  fields?: PasswordRecoveryEmailFieldErrors;
  email?: string;
}>;

export type ResetPasswordActionState = Readonly<{
  status: "idle" | "error" | "success";
  message?: string;
  fields?: PasswordResetFieldErrors;
}>;

const requestFailureMessages = {
  human_challenge_failed: "Refaça a verificação de segurança e tente novamente.",
  rate_limited: "Muitas solicitações. Aguarde um momento e tente novamente.",
  unexpected_response: "Não foi possível solicitar a recuperação. Tente novamente.",
  unavailable: "O serviço está indisponível no momento. Tente novamente mais tarde.",
} as const;

const resetFailureMessages = {
  rate_limited: "Muitas tentativas. Aguarde um momento e tente novamente.",
  unexpected_response: "Não foi possível redefinir sua senha. Tente novamente.",
  unavailable: "O serviço está indisponível no momento. Tente novamente mais tarde.",
} as const;

export async function requestPasswordResetAction(
  _previousState: RequestPasswordResetActionState,
  formData: FormData,
): Promise<RequestPasswordResetActionState> {
  const email = String(formData.get("email") ?? "");
  const validation = validatePasswordRecoveryEmail({ email });

  if (!validation.ok) {
    return {
      status: "error",
      message: "Revise o e-mail informado.",
      fields: validation.fields,
      email,
    };
  }

  const captchaToken = readTurnstileToken(formData);
  if (!captchaToken) {
    return { status: "error", message: "Conclua a verificação de segurança.", email };
  }

  const result = await requestPasswordReset(validation.data, captchaToken, { apiBaseUrl: getReunivaApiBaseUrl() });
  if (!result.ok) {
    return {
      status: "error",
      message: requestFailureMessages[result.reason],
      email: validation.data.email,
    };
  }

  return {
    status: "success",
    message: "Se existir uma conta com este e-mail, enviaremos as instruções de recuperação.",
    email: validation.data.email,
  };
}

export async function resetPasswordAction(
  _previousState: ResetPasswordActionState,
  formData: FormData,
): Promise<ResetPasswordActionState> {
  const validation = validatePasswordResetInput({
    token: String(formData.get("token") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    passwordConfirmation: String(formData.get("passwordConfirmation") ?? ""),
  });

  if (!validation.ok) {
    return {
      status: "error",
      message: validation.fields.token
        ? "Este link de redefinição é inválido ou está incompleto."
        : "Revise os campos indicados.",
      fields: validation.fields,
    };
  }

  const result = await resetPassword(validation.data, { apiBaseUrl: getReunivaApiBaseUrl() });
  if (result.ok) {
    return { status: "success", message: "Senha redefinida com segurança." };
  }

  if (result.reason === "invalid_token") {
    return {
      status: "error",
      message: "Este link de redefinição é inválido ou expirou. Solicite um novo link.",
      fields: { token: "Solicite um novo link de recuperação." },
    };
  }

  if (result.reason === "invalid_password") {
    return {
      status: "error",
      message: "Revise os campos indicados.",
      fields: { newPassword: "A nova senha foi recusada. Escolha outra senha." },
    };
  }

  return { status: "error", message: resetFailureMessages[result.reason] };
}
