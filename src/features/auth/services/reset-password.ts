import type { PasswordResetRequest } from "../schemas/password-recovery-schema";
import { authEndpoint, authRequestInit, readAuthErrorCode } from "./auth-http";

type ResetPasswordDependencies = Readonly<{
  apiBaseUrl: string;
  fetcher?: typeof fetch;
}>;

type ResetPasswordFailure =
  | "invalid_token"
  | "invalid_password"
  | "rate_limited"
  | "unexpected_response"
  | "unavailable";

export type ResetPasswordResult =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; reason: ResetPasswordFailure }>;

export async function resetPassword(
  input: PasswordResetRequest,
  dependencies: ResetPasswordDependencies,
): Promise<ResetPasswordResult> {
  const fetcher = dependencies.fetcher ?? fetch;

  try {
    const response = await fetcher(
      authEndpoint(dependencies.apiBaseUrl, "reset-password"),
      authRequestInit(input),
    );

    if (response.status === 204) return { ok: true };

    const body: unknown = await response.json().catch(() => null);
    const code = readAuthErrorCode(body);
    if (response.status === 401 && code === "AUTH_PASSWORD_RESET_TOKEN_INVALID") {
      return { ok: false, reason: "invalid_token" };
    }
    if (response.status === 422 && code === "AUTH_PASSWORD_INVALID") {
      return { ok: false, reason: "invalid_password" };
    }
    if (response.status === 429 && code === "AUTH_RATE_LIMIT_EXCEEDED") {
      return { ok: false, reason: "rate_limited" };
    }

    return { ok: false, reason: "unexpected_response" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
