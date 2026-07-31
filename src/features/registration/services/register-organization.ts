import type { RegistrationRequest } from "../schemas/registration-schema";

type RegistrationFailure =
  | "email_already_exists"
  | "slug_already_exists"
  | "document_already_exists"
  | "invalid_data"
  | "human_challenge_failed"
  | "rate_limited"
  | "unexpected_response"
  | "unavailable";

export type RegistrationResult = Readonly<{ ok: true }> | Readonly<{ ok: false; reason: RegistrationFailure }>;

type Dependencies = Readonly<{ apiBaseUrl: string; fetcher?: typeof fetch }>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readErrorCode(value: unknown): string | null {
  return isRecord(value) && isRecord(value.error) && typeof value.error.code === "string"
    ? value.error.code
    : null;
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isSuccessBody(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.data)) return false;
  const data = value.data;
  return isUuid(data.church_id)
    && isUuid(data.congregation_id)
    && isUuid(data.administrator_id)
    && data.status === "pending_email_verification"
    && data.email_verification_required === true;
}

const conflictReasons: Readonly<Record<string, RegistrationFailure>> = {
  USER_EMAIL_ALREADY_EXISTS: "email_already_exists",
  CHURCH_SLUG_ALREADY_EXISTS: "slug_already_exists",
  CHURCH_DOCUMENT_ALREADY_EXISTS: "document_already_exists",
};

export async function registerOrganization(input: RegistrationRequest, captchaToken: string, dependencies: Dependencies): Promise<RegistrationResult> {
  const fetcher = dependencies.fetcher ?? fetch;
  try {
    const response = await fetcher(`${dependencies.apiBaseUrl.replace(/\/$/, "")}/api/v1/churches`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ ...input, captcha_token: captchaToken }),
      cache: "no-store",
    });
    const body: unknown = await response.json().catch(() => null);
    if (response.status === 201) return isSuccessBody(body) ? { ok: true } : { ok: false, reason: "unexpected_response" };
    const code = readErrorCode(body);
    if (response.status === 409 && code && conflictReasons[code]) return { ok: false, reason: conflictReasons[code] };
    if (response.status === 422 && code === "HUMAN_CHALLENGE_FAILED") return { ok: false, reason: "human_challenge_failed" };
    if (response.status === 422) return { ok: false, reason: "invalid_data" };
    if (response.status === 429) return { ok: false, reason: "rate_limited" };
    return { ok: false, reason: "unexpected_response" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
