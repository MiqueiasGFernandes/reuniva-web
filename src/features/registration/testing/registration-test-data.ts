import { RegistrationTimeZone, registrationTimeZoneOptions } from "../enums/registration-time-zone";
import { formatCnpj, formatPhone, formatPostalCode } from "../masks/registration-masks";
import type { RegistrationFormInput } from "../schemas/registration-schema";

type GeneratorDependencies = Readonly<{
  random?: () => number;
  now?: () => number;
}>;

type RuntimeEnvironment = Readonly<{
  NODE_ENV?: string;
  REUNIVA_TEST_AUTOFILL?: string;
}>;

function randomDigit(random: () => number): number {
  return Math.min(9, Math.floor(random() * 10));
}

function cnpjCheckDigit(base: readonly number[], weights: readonly number[]): number {
  const total = base.reduce((sum, digit, index) => sum + digit * weights[index], 0);
  const remainder = total % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

function createCnpj(random: () => number): string {
  const base = Array.from({ length: 8 }, () => randomDigit(random));
  base.push(0, 0, 0, 1);
  const first = cnpjCheckDigit(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = cnpjCheckDigit([...base, first], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return formatCnpj([...base, first, second].join(""));
}

function randomDigits(random: () => number, length: number): string {
  return Array.from({ length }, () => randomDigit(random)).join("");
}

export function createRegistrationTestData(dependencies: GeneratorDependencies = {}): RegistrationFormInput {
  const random = dependencies.random ?? Math.random;
  const now = dependencies.now ?? Date.now;
  const suffix = `${now().toString(36)}${Math.floor(random() * 1_000_000).toString(36)}`;
  const timeZoneIndex = Math.floor(random() * registrationTimeZoneOptions.length);
  const timezone = registrationTimeZoneOptions[timeZoneIndex]?.value ?? RegistrationTimeZone.Brasilia;

  return {
    officialName: `Igreja Comunidade Teste ${suffix}`,
    displayName: `Comunidade ${suffix}`,
    slug: `comunidade-${suffix}`,
    document: createCnpj(random),
    timezone,
    institutionalEmail: `contato+${suffix}@example.com`,
    institutionalPhone: formatPhone(`5511${randomDigits(random, 9)}`),
    website: `https://comunidade-${suffix}.example.com`,
    postalCode: formatPostalCode(randomDigits(random, 8)),
    street: `Rua de Teste ${suffix}`,
    number: String(100 + randomDigit(random)),
    complement: "Sala de testes",
    district: "Centro",
    city: "São Paulo",
    state: "SP",
    country: "BR",
    administratorName: `Administrador Teste ${suffix}`,
    administratorEmail: `admin+${suffix}@example.com`,
    administratorPhone: formatPhone(`5511${randomDigits(random, 9)}`),
    password: "SenhaTeste123",
    passwordConfirmation: "SenhaTeste123",
    termsAccepted: true,
  };
}

export function isTestAutofillEnabled(environment: RuntimeEnvironment): boolean {
  if (environment.NODE_ENV === "production") return false;
  return environment.NODE_ENV === "test" || environment.REUNIVA_TEST_AUTOFILL === "true";
}
