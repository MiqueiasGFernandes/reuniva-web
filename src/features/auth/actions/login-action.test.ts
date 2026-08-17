import { beforeEach, describe, expect, it, vi } from "vitest";
import { authenticate } from "../services/authenticate";
import { loginAction } from "./login-action";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

vi.mock("../services/authenticate", () => ({
  authenticate: vi.fn(),
}));

const authenticateMock = vi.mocked(authenticate);

describe("loginAction", () => {
  beforeEach(() => {
    authenticateMock.mockReset();
  });

  it("informa quando o usuário ou a senha estão incorretos", async () => {
    authenticateMock.mockResolvedValue({ ok: false, reason: "invalid_credentials" });
    const formData = new FormData();
    formData.set("email", "admin@example.com");
    formData.set("password", "incorreta");
    formData.set("captchaToken", "test-token");

    await expect(loginAction({ status: "idle", submission: 0 }, formData)).resolves.toEqual({
      status: "error",
      submission: 1,
      message: "Usuário ou senha incorretos.",
    });
  });

  it("identifica resultados consecutivos com a mesma mensagem", async () => {
    authenticateMock.mockResolvedValue({ ok: false, reason: "invalid_credentials" });
    const formData = new FormData();
    formData.set("email", "admin@example.com");
    formData.set("password", "incorreta");
    formData.set("captchaToken", "test-token");

    const firstResult = await loginAction({ status: "idle", submission: 0 }, formData);
    const secondResult = await loginAction(firstResult, formData);

    expect(secondResult).toMatchObject({
      status: "error",
      submission: 2,
      message: "Usuário ou senha incorretos.",
    });
  });
});
