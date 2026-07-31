import { afterEach, describe, expect, it } from "vitest";
import {
  createReunivaApiFakeServer,
  type ReunivaApiFakeServer,
} from "./reuniva-api-fake-server";

const runningServers: ReunivaApiFakeServer[] = [];

async function startServer() {
  const server = createReunivaApiFakeServer();
  runningServers.push(server);
  await server.start();
  return server;
}

afterEach(async () => {
  await Promise.all(runningServers.splice(0).map((server) => server.stop()));
});

describe("ReunivaApiFakeServer", () => {
  it("expõe a prontidão necessária para a suíte E2E isolada", async () => {
    const server = await startServer();
    const response = await fetch(`${server.url}/health`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  it("reproduz login, cookie HttpOnly e identidade autenticada", async () => {
    const server = await startServer();

    const login = await fetch(`${server.url}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(server.fixtures.verifiedCredentials),
    });
    const token = await login.json();

    expect(login.status).toBe(200);
    expect(token).toMatchObject({ token_type: "Bearer", expires_in: 900 });
    expect(login.headers.get("set-cookie")).toMatch(
      /^refresh_token=.+; Path=\/api\/v1\/auth; HttpOnly; SameSite=Lax$/,
    );

    const me = await fetch(`${server.url}/api/v1/auth/me`, {
      headers: { authorization: `Bearer ${token.access_token}` },
    });
    expect(me.status).toBe(200);
    expect(await me.json()).toEqual(server.fixtures.currentUser);
  });

  it("rejeita credenciais inválidas e e-mail não verificado", async () => {
    const server = await startServer();

    const invalid = await fetch(`${server.url}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "admin@reuniva.test", password: "wrong" }),
    });
    expect(invalid.status).toBe(401);
    expect(await invalid.json()).toMatchObject({
      error: { code: "AUTH_INVALID_CREDENTIALS" },
    });

    const unverified = await fetch(`${server.url}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(server.fixtures.unverifiedCredentials),
    });
    expect(unverified.status).toBe(403);
    expect(await unverified.json()).toMatchObject({
      error: { code: "AUTH_EMAIL_NOT_VERIFIED" },
    });
  });

  it("rotaciona refresh token e revoga a sessão quando o token é reutilizado", async () => {
    const server = await startServer();
    const first = await server.login();

    const refresh = await fetch(`${server.url}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { cookie: `refresh_token=${first.refreshToken}` },
    });
    expect(refresh.status).toBe(200);

    const reused = await fetch(`${server.url}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { cookie: `refresh_token=${first.refreshToken}` },
    });
    expect(reused.status).toBe(401);
    expect(await reused.json()).toMatchObject({
      error: { code: "AUTH_REFRESH_TOKEN_INVALID" },
    });

    const me = await fetch(`${server.url}/api/v1/auth/me`, {
      headers: { authorization: `Bearer ${first.accessToken}` },
    });
    expect(me.status).toBe(401);
  });

  it("reproduz respostas neutras e cadastro inicial contratado", async () => {
    const server = await startServer();

    const forgot = await fetch(`${server.url}/api/v1/auth/forgot-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "unknown@example.com" }),
    });
    expect(forgot.status).toBe(204);

    const registration = await fetch(`${server.url}/api/v1/churches`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(server.fixtures.registrationRequest),
    });
    expect(registration.status).toBe(201);
    expect(await registration.json()).toMatchObject({
      data: {
        status: "pending_email_verification",
        email_verification_required: true,
      },
    });
  });

  it("redefine a senha com token de uso único e revoga seu reuso", async () => {
    const server = await startServer();
    const request = await fetch(`${server.url}/api/v1/auth/forgot-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: server.fixtures.verifiedCredentials.email }),
    });
    expect(request.status).toBe(204);

    const reset = () => fetch(`${server.url}/api/v1/auth/reset-password`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: server.fixtures.passwordResetToken,
        new_password: "NovaSenhaSegura123",
      }),
    });

    expect((await reset()).status).toBe(204);
    const reused = await reset();
    expect(reused.status).toBe(401);
    expect(await reused.json()).toMatchObject({
      error: { code: "AUTH_PASSWORD_RESET_TOKEN_INVALID" },
    });
  });

  it("permite enfileirar uma resposta contratada para cenários de falha", async () => {
    const server = await startServer();
    server.enqueueResponse("POST", "/api/v1/auth/login", {
      status: 429,
      body: {
        error: {
          code: "AUTH_RATE_LIMIT_EXCEEDED",
          message: "Muitas tentativas. Tente novamente mais tarde.",
        },
      },
    });

    const response = await fetch(`${server.url}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(server.fixtures.verifiedCredentials),
    });
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({
      error: { code: "AUTH_RATE_LIMIT_EXCEEDED" },
    });
  });
});
