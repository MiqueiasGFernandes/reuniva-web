import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerOrganization } from "../services/register-organization";
import { registerOrganizationAction } from "./register-organization-action";

vi.mock("../services/register-organization", () => ({ registerOrganization: vi.fn() }));
const registerMock = vi.mocked(registerOrganization);

function validFormData(): FormData {
  const formData = new FormData();
  const values = {
    officialName: "Igreja Batista Central de Jundiaí", displayName: "Igreja Batista Central",
    slug: "igreja-central-jundiai", document: "", timezone: "America/Sao_Paulo",
    institutionalEmail: "contato@igreja.com.br", institutionalPhone: "+5511999999999", website: "",
    postalCode: "13200-000", street: "Rua das Igrejas", number: "100", complement: "",
    district: "Centro", city: "Jundiaí", state: "SP", country: "BR",
    administratorName: "João da Silva", administratorEmail: "joao@igreja.com.br",
    administratorPhone: "+5511999999999", password: "SenhaSegura123", passwordConfirmation: "SenhaSegura123",
  };
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  formData.set("termsAccepted", "on");
  formData.set("captchaToken", "test-token");
  return formData;
}

describe("registerOrganizationAction", () => {
  beforeEach(() => registerMock.mockReset());

  it("confirma cadastro pendente de verificação", async () => {
    registerMock.mockResolvedValue({ ok: true });
    await expect(registerOrganizationAction({ status: "idle" }, validFormData())).resolves.toMatchObject({
      status: "success",
      message: "Organização criada. Verifique seu e-mail para ativar o acesso.",
    });
  });

  it("associa conflito de slug ao campo correspondente", async () => {
    registerMock.mockResolvedValue({ ok: false, reason: "slug_already_exists" });
    await expect(registerOrganizationAction({ status: "idle" }, validFormData())).resolves.toMatchObject({
      status: "error",
      message: "Revise os campos indicados.",
      fields: { slug: "Este endereço público já está em uso." },
    });
  });
});
