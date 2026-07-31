export enum RegistrationTimeZone {
  Noronha = "America/Noronha",
  Brasilia = "America/Sao_Paulo",
  Manaus = "America/Manaus",
  RioBranco = "America/Rio_Branco",
}

export const registrationTimeZoneOptions = [
  { value: RegistrationTimeZone.Noronha, label: "Fernando de Noronha (GMT-2)" },
  { value: RegistrationTimeZone.Brasilia, label: "Brasília (GMT-3)" },
  { value: RegistrationTimeZone.Manaus, label: "Manaus (GMT-4)" },
  { value: RegistrationTimeZone.RioBranco, label: "Rio Branco (GMT-5)" },
] as const;

export function isRegistrationTimeZone(value: string): value is RegistrationTimeZone {
  return Object.values(RegistrationTimeZone).some((timeZone) => timeZone === value);
}
