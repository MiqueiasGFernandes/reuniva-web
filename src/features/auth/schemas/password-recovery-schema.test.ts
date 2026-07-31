import { describe, expect, it } from "vitest";
import {
  validatePasswordRecoveryEmail,
  validatePasswordResetInput,
} from "./password-recovery-schema";

describe("validatePasswordRecoveryEmail", () => {
  it("normaliza um e-mail válido", () => {
    expect(validatePasswordRecoveryEmail({ email: "  PESSOA@EXAMPLE.COM " })).toEqual({
      ok: true,
      data: { email: "pessoa@example.com" },
    });
  });

  it("rejeita um e-mail inválido", () => {
    expect(validatePasswordRecoveryEmail({ email: "pessoa@" })).toEqual({
      ok: false,
      fields: { email: "Digite um endereço de e-mail válido." },
    });
  });
});

describe("validatePasswordResetInput", () => {
  const token = "password-reset-token-valid-for-tests-000001";

  it("aceita o token e duas senhas iguais com pelo menos dez caracteres", () => {
    expect(validatePasswordResetInput({
      token,
      newPassword: "NovaSenha123",
      passwordConfirmation: "NovaSenha123",
    })).toEqual({
      ok: true,
      data: { token, new_password: "NovaSenha123" },
    });
  });

  it("rejeita senhas divergentes", () => {
    expect(validatePasswordResetInput({
      token,
      newPassword: "NovaSenha123",
      passwordConfirmation: "OutraSenha123",
    })).toEqual({
      ok: false,
      fields: { passwordConfirmation: "As senhas informadas são diferentes." },
    });
  });

  it("rejeita token fora do contrato e senha curta", () => {
    expect(validatePasswordResetInput({
      token: "curto",
      newPassword: "curta",
      passwordConfirmation: "curta",
    })).toEqual({
      ok: false,
      fields: {
        token: "O link de redefinição é inválido ou está incompleto.",
        newPassword: "A senha deve ter entre 10 e 128 caracteres.",
      },
    });
  });
});
