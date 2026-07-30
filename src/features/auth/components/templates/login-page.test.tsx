import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home", () => {
  it("apresenta o login como primeira tela", () => {
    const html = renderToStaticMarkup(<Home />);

    expect(html).toContain(">A missão une</span>");
    expect(html).toContain(">Reuniva</span> organiza</span>");
    expect(html).toContain("Entre na sua conta");
    expect(html).toContain("%2Flogo.png");
    expect(html).toContain('type="email"');
    expect(html).toContain('type="password"');
    expect(html).toContain("Entrar");
    expect(html).not.toContain("Frontend em estruturação");
  });
});
