import { describe, expect, it, vi } from "vitest";
import { requestPasswordReset } from "./request-password-reset";

describe("requestPasswordReset", () => {
  it("envia o e-mail conforme o contrato e aceita somente 204", async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 204 }));

    await expect(requestPasswordReset(
      { email: "pessoa@example.com" },
      "captcha-token",
      { apiBaseUrl: "http://localhost:8000/", fetcher },
    )).resolves.toEqual({ ok: true });

    expect(fetcher).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/forgot-password",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "pessoa@example.com", captcha_token: "captcha-token" }),
        cache: "no-store",
      }),
    );
  });

  it("traduz rate limiting sem expor a resposta externa", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      error: { code: "AUTH_RATE_LIMIT_EXCEEDED", message: "Too many requests" },
    }), { status: 429 }));

    await expect(requestPasswordReset(
      { email: "pessoa@example.com" },
      "captcha-token",
      { apiBaseUrl: "http://localhost:8000", fetcher },
    )).resolves.toEqual({ ok: false, reason: "rate_limited" });
  });

  it("rejeita uma resposta de sucesso fora do contrato", async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 200 }));

    await expect(requestPasswordReset(
      { email: "pessoa@example.com" },
      "captcha-token",
      { apiBaseUrl: "http://localhost:8000", fetcher },
    )).resolves.toEqual({ ok: false, reason: "unexpected_response" });
  });
});
