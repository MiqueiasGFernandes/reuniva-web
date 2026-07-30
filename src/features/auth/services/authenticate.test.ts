import { describe, expect, it, vi } from "vitest";
import { authenticate } from "./authenticate";

describe("authenticate", () => {
  it("envia o contrato de login e retorna os tokens validados", async () => {
    const fetcher = vi.fn(async () =>
      new Response(
        JSON.stringify({ access_token: "access", token_type: "Bearer", expires_in: 900 }),
        {
          status: 200,
          headers: { "set-cookie": "refresh_token=refresh; HttpOnly; Path=/api/v1/auth; SameSite=Lax" },
        },
      ),
    );

    const result = await authenticate(
      { email: "admin@example.com", password: "secret" },
      { apiBaseUrl: "http://localhost:8000", fetcher },
    );

    expect(fetcher).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "admin@example.com", password: "secret" }),
      }),
    );
    expect(result).toEqual({
      ok: true,
      accessToken: "access",
      refreshToken: "refresh",
      expiresIn: 900,
    });
  });

  it("traduz credenciais inválidas sem expor detalhes", async () => {
    const fetcher = vi.fn(async () =>
      new Response(
        JSON.stringify({ error: { code: "AUTH_INVALID_CREDENTIALS", message: "Invalid" } }),
        { status: 401 },
      ),
    );

    await expect(
      authenticate(
        { email: "admin@example.com", password: "wrong" },
        { apiBaseUrl: "http://localhost:8000", fetcher },
      ),
    ).resolves.toEqual({ ok: false, reason: "invalid_credentials" });
  });

  it("rejeita uma resposta de sucesso incompatível com o contrato", async () => {
    const fetcher = vi.fn(async () =>
      new Response(JSON.stringify({ access_token: "access" }), { status: 200 }),
    );

    await expect(
      authenticate(
        { email: "admin@example.com", password: "secret" },
        { apiBaseUrl: "http://localhost:8000", fetcher },
      ),
    ).resolves.toEqual({ ok: false, reason: "unexpected_response" });
  });
});
