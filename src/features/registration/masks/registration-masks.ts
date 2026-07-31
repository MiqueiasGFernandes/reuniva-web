function digitsOnly(value: string, maximum: number): string {
  return value.replace(/\D/g, "").slice(0, maximum);
}

export function formatCnpj(value: string): string {
  const digits = digitsOnly(value, 14);
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function formatPostalCode(value: string): string {
  return digitsOnly(value, 8).replace(/^(\d{5})(\d)/, "$1-$2");
}

export function formatPhone(value: string): string {
  const digits = digitsOnly(value, 13);
  if (!digits) return "";

  const country = digits.slice(0, 2);
  const area = digits.slice(2, 4);
  const subscriber = digits.slice(4);
  let formatted = `+${country}`;
  if (area) formatted += ` (${area}${area.length === 2 ? ")" : ""}`;
  if (!subscriber) return formatted;

  const prefixLength = subscriber.length === 9 ? 5 : Math.min(4, subscriber.length);
  const prefix = subscriber.slice(0, prefixLength);
  const suffix = subscriber.slice(prefixLength);
  return `${formatted} ${prefix}${suffix ? `-${suffix}` : ""}`;
}

export type RegistrationMask = "cnpj" | "phone" | "postalCode";

export const registrationMasks: Readonly<Record<RegistrationMask, (value: string) => string>> = {
  cnpj: formatCnpj,
  phone: formatPhone,
  postalCode: formatPostalCode,
};
