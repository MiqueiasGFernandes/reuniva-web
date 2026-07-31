import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestPasswordReset } from "../services/request-password-reset";
import { resetPassword } from "../services/reset-password";
import {
  requestPasswordResetAction,
  resetPasswordAction,
} from "./password-recovery-actions";

vi.mock("../services/request-password-reset", () => ({ requestPasswordReset: vi.fn() }));
vi.mock("../services/reset-password", () => ({ resetPassword: vi.fn() }));

const requestPasswordResetMock = vi.mocked(requestPasswordReset);
const resetPasswordMock = vi.mocked(resetPassword);

describe("password recovery actions", () => {
  beforeEach(() => {
    requestPasswordResetMock.mockReset();
    resetPasswordMock.mockReset();
  });

  it("solicita a recuperação com e-mail normalizado e mantém resposta neutra", async () => {
    requestPasswordResetMock.mockResolvedValue({ ok: true });
    const formData = new FormData();
    formData.set("email", " PESSOA@EXAMPLE.COM ");
    formData.set("captchaToken", "test-token");

    await expect(requestPasswordResetAction({ status: "idle" }, formData)).resolves.toEqual({
      status: "success",
      message: "Se existir uma conta com este e-mail, enviaremos as instruções de recuperação.",
      email: "pessoa@example.com",
    });
    expect(requestPasswordResetMock).toHaveBeenCalledWith(
      { email: "pessoa@example.com" },
      "test-token",
      expect.objectContaining({ apiBaseUrl: expect.any(String) }),
    );
  });

  it("não chama a API quando o e-mail é inválido", async () => {
    const formData = new FormData();
    formData.set("email", "pessoa@");

    await expect(requestPasswordResetAction({ status: "idle" }, formData)).resolves.toEqual({
      status: "error",
      message: "Revise o e-mail informado.",
      fields: { email: "Digite um endereço de e-mail válido." },
      email: "pessoa@",
    });
    expect(requestPasswordResetMock).not.toHaveBeenCalled();
  });

  it("não chama a API quando as senhas divergem", async () => {
    const formData = new FormData();
    formData.set("token", "password-reset-token-valid-for-tests-000001");
    formData.set("newPassword", "NovaSenha123");
    formData.set("passwordConfirmation", "OutraSenha123");

    await expect(resetPasswordAction({ status: "idle" }, formData)).resolves.toEqual({
      status: "error",
      message: "Revise os campos indicados.",
      fields: { passwordConfirmation: "As senhas informadas são diferentes." },
    });
    expect(resetPasswordMock).not.toHaveBeenCalled();
  });

  it("traduz token inválido para uma mensagem segura", async () => {
    resetPasswordMock.mockResolvedValue({ ok: false, reason: "invalid_token" });
    const formData = new FormData();
    formData.set("token", "password-reset-token-valid-for-tests-000001");
    formData.set("newPassword", "NovaSenha123");
    formData.set("passwordConfirmation", "NovaSenha123");

    await expect(resetPasswordAction({ status: "idle" }, formData)).resolves.toEqual({
      status: "error",
      message: "Este link de redefinição é inválido ou expirou. Solicite um novo link.",
      fields: { token: "Solicite um novo link de recuperação." },
    });
  });
});
