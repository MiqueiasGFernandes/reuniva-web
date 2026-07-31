"use server";

import { getReunivaApiBaseUrl } from "@/config/reuniva-api";
import { readTurnstileToken } from "@/features/security/turnstile-token";
import { validateRegistrationInput, type RegistrationFieldErrors, type RegistrationFormInput } from "../schemas/registration-schema";
import { registerOrganization } from "../services/register-organization";

export type RegistrationActionState = Readonly<{
  status: "idle" | "error" | "success";
  message?: string;
  fields?: RegistrationFieldErrors;
  values?: Partial<Omit<RegistrationFormInput, "password" | "passwordConfirmation">>;
}>;

function readForm(formData: FormData): RegistrationFormInput {
  const text = (name: string) => String(formData.get(name) ?? "");
  return {
    officialName: text("officialName"), displayName: text("displayName"), slug: text("slug"),
    document: text("document"), timezone: text("timezone"), institutionalEmail: text("institutionalEmail"),
    institutionalPhone: text("institutionalPhone"), website: text("website"), postalCode: text("postalCode"),
    street: text("street"), number: text("number"), complement: text("complement"), district: text("district"),
    city: text("city"), state: text("state"), country: text("country"), administratorName: text("administratorName"),
    administratorEmail: text("administratorEmail"), administratorPhone: text("administratorPhone"),
    password: text("password"), passwordConfirmation: text("passwordConfirmation"),
    termsAccepted: formData.get("termsAccepted") === "on",
  };
}

const generalMessages = {
  human_challenge_failed: "Refaça a verificação de segurança e tente novamente.",
  invalid_data: "Alguns dados foram recusados. Revise o formulário e tente novamente.",
  rate_limited: "Muitas tentativas. Aguarde um momento e tente novamente.",
  unexpected_response: "Não foi possível concluir o cadastro. Tente novamente.",
  unavailable: "O serviço está indisponível no momento. Tente novamente mais tarde.",
} as const;

export async function registerOrganizationAction(
  _previousState: RegistrationActionState,
  formData: FormData,
): Promise<RegistrationActionState> {
  const input = readForm(formData);
  const { password: _password, passwordConfirmation: _passwordConfirmation, ...values } = input;
  void _password;
  void _passwordConfirmation;
  const validation = validateRegistrationInput(input);
  if (!validation.ok) return { status: "error", message: "Revise os campos indicados.", fields: validation.fields, values };

  const captchaToken = readTurnstileToken(formData);
  if (!captchaToken) return { status: "error", message: "Conclua a verificação de segurança.", values };

  const result = await registerOrganization(validation.data, captchaToken, { apiBaseUrl: getReunivaApiBaseUrl() });
  if (result.ok) return { status: "success", message: "Organização criada. Verifique seu e-mail para ativar o acesso." };
  if (result.reason === "email_already_exists") return { status: "error", message: "Revise os campos indicados.", fields: { administratorEmail: "Já existe uma conta com este e-mail." }, values };
  if (result.reason === "slug_already_exists") return { status: "error", message: "Revise os campos indicados.", fields: { slug: "Este endereço público já está em uso." }, values };
  if (result.reason === "document_already_exists") return { status: "error", message: "Revise os campos indicados.", fields: { document: "Já existe uma organização com este CNPJ." }, values };
  return { status: "error", message: generalMessages[result.reason], values };
}
