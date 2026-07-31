import { describe, expect, it } from "vitest";
import { validateRegistrationInput } from "../schemas/registration-schema";
import { createRegistrationTestData, isTestAutofillEnabled } from "./registration-test-data";

describe("createRegistrationTestData", () => {
  it("gera um cadastro completo e válido de forma determinística", () => {
    const data = createRegistrationTestData({ random: () => 0.42, now: () => 1_785_451_200_000 });

    expect(data.slug).toMatch(/^comunidade-[a-z0-9]+$/);
    expect(data.document).toMatch(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
    expect(data.termsAccepted).toBe(true);
    expect(validateRegistrationInput(data).ok).toBe(true);
  });
});

describe("isTestAutofillEnabled", () => {
  it("habilita em NODE_ENV test", () => {
    expect(isTestAutofillEnabled({ NODE_ENV: "test" })).toBe(true);
  });

  it("exige flag explícita fora de test e nunca habilita em produção", () => {
    expect(isTestAutofillEnabled({ NODE_ENV: "development", REUNIVA_TEST_AUTOFILL: "true" })).toBe(true);
    expect(isTestAutofillEnabled({ NODE_ENV: "development" })).toBe(false);
    expect(isTestAutofillEnabled({ NODE_ENV: "production", REUNIVA_TEST_AUTOFILL: "true" })).toBe(false);
  });
});
