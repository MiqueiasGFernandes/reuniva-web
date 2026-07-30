"use server";

import { cookies } from "next/headers";
import { authenticate } from "../services/authenticate";
import { validateLoginInput } from "../schemas/login-schema";

export type LoginActionState = Readonly<{
  status: "idle" | "error" | "success";
  message?: string;
  fields?: Readonly<{ email?: string; password?: string }>;
}>;

export const initialLoginState: LoginActionState = { status: "idle" };

function getApiBaseUrl(): string {
  const configuredUrl = process.env.REUNIVA_API_URL?.trim();
  if (configuredUrl) return configuredUrl;
  if (process.env.NODE_ENV !== "production") return "http://localhost:8000";
  throw new Error("REUNIVA_API_URL must be configured in production.");
}

const failureMessages = {
  invalid_credentials: "E-mail ou senha inválidos.",
  email_not_verified: "Confirme seu e-mail antes de entrar.",
  rate_limited: "Muitas tentativas. Aguarde um momento e tente novamente.",
  unexpected_response: "Não foi possível concluir o login. Tente novamente.",
  unavailable: "O serviço está indisponível no momento. Tente novamente mais tarde.",
} as const;

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const validation = validateLoginInput({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!validation.ok) {
    return {
      status: "error",
      message: "Revise os campos indicados.",
      fields: validation.fields,
    };
  }

  const result = await authenticate(validation.data, { apiBaseUrl: getApiBaseUrl() });
  if (!result.ok) {
    return { status: "error", message: failureMessages[result.reason] };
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

  return { status: "success", message: "Login realizado com sucesso." };
}
