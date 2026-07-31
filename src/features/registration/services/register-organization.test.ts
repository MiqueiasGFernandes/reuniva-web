import { describe, expect, it, vi } from "vitest";
import { RegistrationTimeZone } from "../enums/registration-time-zone";
import type { RegistrationRequest } from "../schemas/registration-schema";
import { registerOrganization } from "./register-organization";

const request = {
  official_name: "Igreja Batista Central de Jundiaí",
  display_name: "Igreja Batista Central",
  document: null,
  institutional_email: "contato@igreja.com.br",
  institutional_phone: "+5511999999999",
  website: null,
  slug: "igreja-central-jundiai",
  timezone: RegistrationTimeZone.Brasilia,
  address: {
    postal_code: "13200-000",
    street: "Rua das Igrejas",
    number: "100",
    complement: null,
    district: "Centro",
    city: "Jundiaí",
    state: "SP",
    country: "BR",
  },
  administrator: {
    name: "João da Silva",
    email: "joao@igreja.com.br",
    phone: "+5511999999999",
    password: "SenhaSegura123",
    password_confirmation: "SenhaSegura123",
  },
  terms_accepted: true,
} satisfies RegistrationRequest;

describe("registerOrganization", () => {
  it("aceita somente a resposta de sucesso contratada", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({
        data: {
          church_id: "7a3aa748-53fd-47a9-b54e-429ba5e5405d",
          congregation_id: "069bd8f6-16ee-4d20-b35b-b60b1e5fbb7e",
          administrator_id: "7b29c563-a82f-4ec6-9646-1ed4fba9190d",
          status: "pending_email_verification",
          email_verification_required: true,
        },
      }), { status: 201, headers: { "content-type": "application/json" } }),
    );

    await expect(registerOrganization(request, "captcha-token", { apiBaseUrl: "http://api.test", fetcher }))
      .resolves.toEqual({ ok: true });
  });

  it("traduz conflito de e-mail sem confiar em mensagens externas", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ error: { code: "USER_EMAIL_ALREADY_EXISTS", message: "interno" } }), {
        status: 409,
      }),
    );

    await expect(registerOrganization(request, "captcha-token", { apiBaseUrl: "http://api.test", fetcher }))
      .resolves.toEqual({ ok: false, reason: "email_already_exists" });
  });
});
