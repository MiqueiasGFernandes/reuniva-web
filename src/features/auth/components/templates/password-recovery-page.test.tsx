import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  RequestPasswordRecoveryPage,
  ResetPasswordPage,
} from "./password-recovery-page";

describe("password recovery pages", () => {
  it("apresenta a solicitação de link com navegação de retorno", () => {
    const html = renderToStaticMarkup(<RequestPasswordRecoveryPage />);

    expect(html).toContain("Recupere seu acesso");
    expect(html).toContain('name="email"');
    expect(html).toContain("Enviar link");
    expect(html).toContain('href="/"');
  });

  it("apresenta a redefinição com o token opaco e a regra contratada", () => {
    const token = "password-reset-token-valid-for-tests-000001";
    const html = renderToStaticMarkup(<ResetPasswordPage token={token} />);

    expect(html).toContain("Crie uma nova senha");
    expect(html).toContain(`name="token" value="${token}"`);
    expect(html).toContain('name="newPassword"');
    expect(html).toContain('name="passwordConfirmation"');
    expect(html).toContain("Use 10+ caracteres");
  });

  it("bloqueia um link sem token contratualmente válido", () => {
    const html = renderToStaticMarkup(<ResetPasswordPage token="curto" />);

    expect(html).toContain("Link inválido ou incompleto");
    expect(html).toContain('href="/recuperar-senha"');
    expect(html).not.toContain('name="newPassword"');
  });
});
