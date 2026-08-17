"use server";

import { cookies } from "next/headers";
import { getReunivaApiBaseUrl } from "@/config/reuniva-api";
import { readTurnstileToken } from "@/features/security/turnstile-token";
import { authenticate } from "../services/authenticate";
import { validateLoginInput } from "../schemas/login-schema";

export type LoginActionState = Readonly<{
  status: "idle" | "error" | "success";
  submission: number;
  message?: string;
  fields?: Readonly<{ email?: string; password?: string }>;
}>;

const failureMessages = {
  invalid_credentials: "Usuário ou senha incorretos.",
  email_not_verified: "Confirme seu e-mail antes de entrar.",
  human_challenge_failed: "Refaça a verificação de segurança e tente novamente.",
  rate_limited: "Muitas tentativas. Aguarde um momento e tente novamente.",
  unexpected_response: "Não foi possível concluir o login. Tente novamente.",
  unavailable: "O serviço está indisponível no momento. Tente novamente mais tarde.",
} as const;

export async function loginAction(
  previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const submission = previousState.submission + 1;
  const validation = validateLoginInput({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!validation.ok) {
    return {
      status: "error",
      submission,
      message: "Revise os campos indicados.",
      fields: validation.fields,
    };
  }

  const captchaToken = readTurnstileToken(formData);
  if (!captchaToken) {
    return { status: "error", submission, message: "Conclua a verificação de segurança." };
  }

  const result = await authenticate(validation.data, captchaToken, { apiBaseUrl: getReunivaApiBaseUrl() });
  if (!result.ok) {
    return { status: "error", submission, message: failureMessages[result.reason] };
  }

  const cookieStore = await cookies();
  const secure = process.env.NODE_ENV === "production";
  cookieStore.set("reuniva_access_token", result.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: result.expiresIn,
  });
  cookieStore.set("refresh_token", result.refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/api/v1/auth",
  });

  return { status: "success", submission, message: "Login realizado com sucesso." };
}
