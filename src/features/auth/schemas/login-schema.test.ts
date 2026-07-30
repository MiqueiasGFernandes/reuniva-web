import { describe, expect, it } from "vitest";
import { validateLoginInput } from "./login-schema";

describe("validateLoginInput", () => {
  it("normaliza um login válido", () => {
    expect(
      validateLoginInput({ email: "  ADMIN@EXAMPLE.COM ", password: "secret" }),
    ).toEqual({ ok: true, data: { email: "admin@example.com", password: "secret" } });
  });

  it("rejeita e-mail inválido e senha vazia", () => {
    expect(validateLoginInput({ email: "invalid", password: "" })).toEqual({
      ok: false,
      fields: {
        email: "Informe um e-mail válido.",
        password: "Informe sua senha.",
      },
    });
  });
});
