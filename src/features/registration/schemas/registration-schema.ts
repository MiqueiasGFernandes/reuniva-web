import { isRegistrationTimeZone, type RegistrationTimeZone } from "../enums/registration-time-zone";

export type RegistrationFormInput = Readonly<{
  officialName: string;
  displayName: string;
  slug: string;
  document: string;
  timezone: string;
  institutionalEmail: string;
  institutionalPhone: string;
  website: string;
  postalCode: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  country: string;
  administratorName: string;
  administratorEmail: string;
  administratorPhone: string;
  password: string;
  passwordConfirmation: string;
  termsAccepted: boolean;
}>;

export type RegistrationRequest = Readonly<{
  official_name: string;
  display_name: string;
  document: string | null;
  institutional_email: string;
  institutional_phone: string;
  website: string | null;
  slug: string;
  timezone: RegistrationTimeZone;
  address: Readonly<{
    postal_code: string;
    street: string;
    number: string;
    complement: string | null;
    district: string;
    city: string;
    state: string;
    country: string;
  }>;
  administrator: Readonly<{
    name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
  }>;
  terms_accepted: true;
}>;

export type RegistrationField = keyof RegistrationFormInput;
export type RegistrationFieldErrors = Partial<Record<RegistrationField, string>>;
export type RegistrationValidation =
  | Readonly<{ ok: true; data: RegistrationRequest }>
  | Readonly<{ ok: false; fields: RegistrationFieldErrors }>;

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const slugPattern = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;

function normalized(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function hasLength(value: string, minimum: number, maximum: number): boolean {
  return value.length >= minimum && value.length <= maximum;
}

function phoneIsValid(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function cnpjCheckDigit(base: string, weights: readonly number[]): string {
  const remainder = [...base].reduce(
    (total, digit, index) => total + Number(digit) * weights[index],
    0,
  ) % 11;

  return remainder < 2 ? "0" : String(11 - remainder);
}

function cnpjIsValid(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) return false;

  const base = digits.slice(0, 12);
  const firstDigit = cnpjCheckDigit(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const secondDigit = cnpjCheckDigit(`${base}${firstDigit}`, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

  return digits.endsWith(`${firstDigit}${secondDigit}`);
}

export function validateRegistrationDocument(document: string): string | undefined {
  if (!document) return undefined;
  return cnpjIsValid(document) ? undefined : "Informe um CNPJ válido.";
}

export function validateRegistrationInput(input: RegistrationFormInput): RegistrationValidation {
  const fields: RegistrationFieldErrors = {};
  const officialName = normalized(input.officialName);
  const displayName = normalized(input.displayName);
  const slug = input.slug.trim().toLowerCase();
  const institutionalEmail = input.institutionalEmail.trim().toLowerCase();
  const administratorEmail = input.administratorEmail.trim().toLowerCase();
  const website = input.website.trim();

  if (!hasLength(officialName, 3, 150)) fields.officialName = "Informe o nome oficial (3 a 150 caracteres).";
  if (!hasLength(displayName, 2, 100)) fields.displayName = "Informe o nome de exibição (2 a 100 caracteres).";
  if (!hasLength(slug, 3, 60) || !slugPattern.test(slug)) fields.slug = "Use letras, números e hífens na URL personalizada.";
  const documentError = validateRegistrationDocument(input.document);
  if (documentError) fields.document = documentError;
  if (!isRegistrationTimeZone(input.timezone.trim())) fields.timezone = "Selecione um fuso horário válido.";
  if (!emailPattern.test(institutionalEmail) || institutionalEmail.length > 254) fields.institutionalEmail = "Informe um e-mail institucional válido.";
  if (!phoneIsValid(input.institutionalPhone)) fields.institutionalPhone = "Informe um telefone com DDD e código do país.";
  if (website) {
    try {
      const parsed = new URL(website);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
    } catch {
      fields.website = "Informe uma URL completa, começando com http:// ou https://.";
    }
  }
  if (!input.postalCode.trim()) fields.postalCode = "Informe o CEP.";
  if (!input.street.trim()) fields.street = "Informe o logradouro.";
  if (!input.number.trim()) fields.number = "Informe o número.";
  if (!input.district.trim()) fields.district = "Informe o bairro.";
  if (!input.city.trim()) fields.city = "Informe a cidade.";
  if (!input.state.trim()) fields.state = "Informe o estado.";
  if (!hasLength(input.country.trim(), 1, 2)) fields.country = "Informe o país com até 2 letras.";
  if (!input.administratorName.trim()) fields.administratorName = "Informe o nome do administrador.";
  if (!emailPattern.test(administratorEmail) || administratorEmail.length > 254) fields.administratorEmail = "Informe um e-mail válido.";
  if (!phoneIsValid(input.administratorPhone)) fields.administratorPhone = "Informe um telefone com DDD e código do país.";
  if (input.password.length < 10 || input.password.length > 128) fields.password = "Use uma senha entre 10 e 128 caracteres.";
  if (input.passwordConfirmation !== input.password) fields.passwordConfirmation = "As senhas precisam ser iguais.";
  if (!input.termsAccepted) fields.termsAccepted = "Aceite os termos para criar a organização.";

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    data: {
      official_name: officialName,
      display_name: displayName,
      document: input.document.trim() || null,
      institutional_email: institutionalEmail,
      institutional_phone: input.institutionalPhone.trim(),
      website: website || null,
      slug,
      timezone: input.timezone.trim() as RegistrationTimeZone,
      address: {
        postal_code: input.postalCode.trim(),
        street: normalized(input.street),
        number: input.number.trim(),
        complement: normalized(input.complement) || null,
        district: normalized(input.district),
        city: normalized(input.city),
        state: input.state.trim(),
        country: input.country.trim().toUpperCase(),
      },
      administrator: {
        name: normalized(input.administratorName),
        email: administratorEmail,
        phone: input.administratorPhone.trim(),
        password: input.password,
        password_confirmation: input.passwordConfirmation,
      },
      terms_accepted: true,
    },
  };
}
