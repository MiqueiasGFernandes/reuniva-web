import type { LoginInput } from "../schemas/login-schema";

type Fetcher = typeof fetch;

type AuthenticateDependencies = Readonly<{
  apiBaseUrl: string;
  fetcher?: Fetcher;
}>;

export type AuthenticationResult =
  | Readonly<{
      ok: true;
      accessToken: string;
      refreshToken: string;
      expiresIn: 900;
    }>
  | Readonly<{
      ok: false;
      reason:
        | "invalid_credentials"
        | "email_not_verified"
        | "human_challenge_failed"
        | "rate_limited"
        | "unexpected_response"
        | "unavailable";
    }>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readAccessToken(value: unknown) {
  if (
    !isRecord(value) ||
    typeof value.access_token !== "string" ||
    value.token_type !== "Bearer" ||
    value.expires_in !== 900
  ) {
    return null;
  }

  return { accessToken: value.access_token, expiresIn: value.expires_in } as const;
}

function readErrorCode(value: unknown): string | null {
  if (!isRecord(value) || !isRecord(value.error) || typeof value.error.code !== "string") {
    return null;
  }

  return value.error.code;
}

function readRefreshToken(setCookie: string | null): string | null {
  const match = setCookie?.match(/(?:^|,\s*)refresh_token=([^;]+)/);
  return match?.[1] ?? null;
}

export async function authenticate(
  input: LoginInput,
  captchaToken: string,
  dependencies: AuthenticateDependencies,
): Promise<AuthenticationResult> {
  const fetcher = dependencies.fetcher ?? fetch;

  try {
    const response = await fetcher(
      `${dependencies.apiBaseUrl.replace(/\/$/, "")}/api/v1/auth/login`,
      {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ ...input, captcha_token: captchaToken }),
        cache: "no-store",
      },
    );
    const body: unknown = await response.json().catch(() => null);

    if (response.ok) {
      const access = readAccessToken(body);
      const refreshToken = readRefreshToken(response.headers.get("set-cookie"));

      return access && refreshToken
        ? { ok: true, ...access, refreshToken }
        : { ok: false, reason: "unexpected_response" };
    }

    const code = readErrorCode(body);
    if (response.status === 401 && code === "AUTH_INVALID_CREDENTIALS") {
      return { ok: false, reason: "invalid_credentials" };
    }
    if (response.status === 403 && code === "AUTH_EMAIL_NOT_VERIFIED") {
      return { ok: false, reason: "email_not_verified" };
    }
    if (response.status === 429 && code === "AUTH_RATE_LIMIT_EXCEEDED") {
      return { ok: false, reason: "rate_limited" };
    }
    if (response.status === 422 && code === "HUMAN_CHALLENGE_FAILED") {
      return { ok: false, reason: "human_challenge_failed" };
    }

    return { ok: false, reason: "unexpected_response" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
