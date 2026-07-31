import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RegistrationSuccess } from "./registration-success";

describe("RegistrationSuccess", () => {
  it("orienta a confirmar o e-mail antes de acessar a Reuniva", () => {
    const html = renderToStaticMarkup(<RegistrationSuccess />);

    expect(html).toContain('role="status"');
    expect(html).toContain("Organização criada!");
    expect(html).toContain("E-mail de verificação enviado");
    expect(html).toContain("Status: aguardando confirmação");
    expect(html).toContain("O link é válido por 24 horas.");
    expect(html).toContain('href="/"');
    expect(html).toContain("Voltar ao login");
  });
});
