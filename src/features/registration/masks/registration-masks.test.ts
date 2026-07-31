import { describe, expect, it } from "vitest";
import { formatCnpj, formatPhone, formatPostalCode } from "./registration-masks";

describe("máscaras do cadastro", () => {
  it("formata CNPJ durante a digitação e limita a 14 dígitos", () => {
    expect(formatCnpj("11222333")).toBe("11.222.333");
    expect(formatCnpj("11.222.333/0001-8199")).toBe("11.222.333/0001-81");
  });

  it("formata telefone brasileiro com código do país e celular", () => {
    expect(formatPhone("55")).toBe("+55");
    expect(formatPhone("5511999999999")).toBe("+55 (11) 99999-9999");
  });

  it("formata CEP e descarta caracteres não numéricos", () => {
    expect(formatPostalCode("13abc200000")).toBe("13200-000");
  });
});
