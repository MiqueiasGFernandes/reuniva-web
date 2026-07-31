import type { Metadata } from "next";
import { RegistrationPage } from "@/features/registration/components/templates/registration-page/registration-page";
import { createRegistrationTestData, isTestAutofillEnabled } from "@/features/registration/testing/registration-test-data";

export const metadata: Metadata = { title: "Cadastre sua organização | Reuniva", description: "Crie sua organização na Reuniva." };

export default function RegistrationRoute() {
  const testData = isTestAutofillEnabled(process.env) ? createRegistrationTestData() : undefined;
  return <RegistrationPage testData={testData} />;
}
