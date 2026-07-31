import { describe, expect, it } from "vitest";
import { RegistrationTimeZone, registrationTimeZoneOptions } from "./registration-time-zone";

describe("RegistrationTimeZone", () => {
  it("oferece as quatro zonas horárias brasileiras como identificadores IANA", () => {
    expect(registrationTimeZoneOptions).toEqual([
      { value: RegistrationTimeZone.Noronha, label: "Fernando de Noronha (GMT-2)" },
      { value: RegistrationTimeZone.Brasilia, label: "Brasília (GMT-3)" },
      { value: RegistrationTimeZone.Manaus, label: "Manaus (GMT-4)" },
      { value: RegistrationTimeZone.RioBranco, label: "Rio Branco (GMT-5)" },
    ]);
  });
});
