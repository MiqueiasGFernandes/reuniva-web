import type { PasswordRecoveryEmailInput } from "../schemas/password-recovery-schema";
import { authEndpoint, authRequestInit, readAuthErrorCode } from "./auth-http";

type RequestPasswordResetDependencies = Readonly<{
  apiBaseUrl: string;
  fetcher?: typeof fetch;
}>;

export type RequestPasswordResetResult =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; reason: "human_challenge_failed" | "rate_limited" | "unexpected_response" | "unavailable" }>;

export async function requestPasswordReset(
  input: PasswordRecoveryEmailInput,
  captchaToken: string,
  dependencies: RequestPasswordResetDependencies,
): Promise<RequestPasswordResetResult> {
  const fetcher = dependencies.fetcher ?? fetch;

  try {
    const response = await fetcher(
      authEndpoint(dependencies.apiBaseUrl, "forgot-password"),
      authRequestInit({ ...input, captcha_token: captchaToken }),
    );

    if (response.status === 204) return { ok: true };

    const body: unknown = await response.json().catch(() => null);
    if (response.status === 429 && readAuthErrorCode(body) === "AUTH_RATE_LIMIT_EXCEEDED") {
      return { ok: false, reason: "rate_limited" };
    }
    if (response.status === 422 && readAuthErrorCode(body) === "HUMAN_CHALLENGE_FAILED") {
      return { ok: false, reason: "human_challenge_failed" };
    }

    return { ok: false, reason: "unexpected_response" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
