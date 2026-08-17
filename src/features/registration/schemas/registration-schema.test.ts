import { describe, expect, it } from "vitest";
import { validateRegistrationDocument, validateRegistrationInput } from "./registration-schema";

const validInput = {
  officialName: " Igreja Batista Central de Jundiaí ",
  displayName: " Igreja Batista Central ",
  slug: "Igreja-Central-Jundiai",
  document: "11.222.333/0001-81",
  timezone: "America/Sao_Paulo",
  institutionalEmail: " CONTATO@IGREJA.COM.BR ",
  institutionalPhone: "+55 (11) 99999-9999",
  website: "https://igreja.com.br",
  postalCode: "13200-000",
  street: "Rua das Igrejas",
  number: "100",
  complement: "",
  district: "Centro",
  city: "Jundiaí",
  state: "SP",
  country: "BR",
  administratorName: "João da Silva",
  administratorEmail: " JOAO@IGREJA.COM.BR ",
  administratorPhone: "+55 (11) 99999-9999",
  password: "SenhaSegura123",
  passwordConfirmation: "SenhaSegura123",
  termsAccepted: true,
};

describe("validateRegistrationInput", () => {
  it("normaliza e converte um cadastro válido para o contrato da API", () => {
    const result = validateRegistrationInput(validInput);

    expect(result).toMatchObject({
      ok: true,
      data: {
        official_name: "Igreja Batista Central de Jundiaí",
        display_name: "Igreja Batista Central",
        slug: "igreja-central-jundiai",
        institutional_email: "contato@igreja.com.br",
        document: "11.222.333/0001-81",
        website: "https://igreja.com.br",
        address: { complement: null, country: "BR" },
        administrator: {
          email: "joao@igreja.com.br",
          password_confirmation: "SenhaSegura123",
        },
        terms_accepted: true,
      },
    });
  });

  it("rejeita senhas divergentes e termos não aceitos", () => {
    const result = validateRegistrationInput({
      ...validInput,
      passwordConfirmation: "OutraSenha123",
      termsAccepted: false,
    });

    expect(result).toEqual({
      ok: false,
      fields: {
        passwordConfirmation: "As senhas precisam ser iguais.",
        termsAccepted: "Aceite os termos para criar a organização.",
      },
    });
  });

  it("rejeita um fuso horário que não pertence ao enum do cadastro", () => {
    const result = validateRegistrationInput({ ...validInput, timezone: "Europe/London" });

    expect(result).toEqual({
      ok: false,
      fields: { timezone: "Selecione um fuso horário válido." },
    });
  });

  it.each(["12.345.678/0001-90", "11.111.111/1111-11"])(
    "rejeita o CNPJ inválido %s",
    (document) => {
      const result = validateRegistrationInput({ ...validInput, document });

      expect(result).toEqual({
        ok: false,
        fields: { document: "Informe um CNPJ válido." },
      });
    },
  );
});

describe("validateRegistrationDocument", () => {
  it("aceita o CNPJ opcional vazio e um CNPJ válido", () => {
    expect(validateRegistrationDocument("")).toBeUndefined();
    expect(validateRegistrationDocument("11.222.333/0001-81")).toBeUndefined();
  });

  it("retorna a mensagem do campo para um CNPJ inválido", () => {
    expect(validateRegistrationDocument("12.345.678/0001-90")).toBe("Informe um CNPJ válido.");
  });
});
