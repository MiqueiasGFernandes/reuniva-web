import { describe, expect, it, vi } from "vitest";
import { resetPassword } from "./reset-password";

describe("resetPassword", () => {
  const input = {
    token: "password-reset-token-valid-for-tests-000001",
    new_password: "NovaSenha123",
  } as const;

  it("envia token e nova senha e aceita somente 204", async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 204 }));

    await expect(resetPassword(input, {
      apiBaseUrl: "http://localhost:8000/",
      fetcher,
    })).resolves.toEqual({ ok: true });

    expect(fetcher).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/reset-password",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(input),
        cache: "no-store",
      }),
    );
  });

  it.each([
    [401, "AUTH_PASSWORD_RESET_TOKEN_INVALID", "invalid_token"],
    [422, "AUTH_PASSWORD_INVALID", "invalid_password"],
    [429, "AUTH_RATE_LIMIT_EXCEEDED", "rate_limited"],
  ] as const)("traduz status %s e código %s", async (status, code, reason) => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      error: { code, message: "Erro externo" },
    }), { status }));

    await expect(resetPassword(input, {
      apiBaseUrl: "http://localhost:8000",
      fetcher,
    })).resolves.toEqual({ ok: false, reason });
  });
});
