import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoginErrorToast } from "./login-error-toast";
import styles from "./login-error-toast.module.css";

describe("LoginErrorToast", () => {
  it("anuncia o erro de login com contexto e mensagem", () => {
    const html = renderToStaticMarkup(
      <LoginErrorToast message="Usuário ou senha incorretos." />,
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-live="assertive"');
    expect(html).toContain('aria-atomic="true"');
    expect(html).toContain(`class="${styles.toast}`);
    expect(html).toContain("Não foi possível entrar");
    expect(html).toContain("Usuário ou senha incorretos.");
  });
});
