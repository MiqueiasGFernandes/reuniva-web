import type { Metadata } from "next";
import { RequestPasswordRecoveryPage } from "@/features/auth/components/templates/password-recovery-page";

export const metadata: Metadata = {
  title: "Recuperar senha | Reuniva",
  description: "Solicite um link seguro para recuperar seu acesso à Reuniva.",
};

export default function PasswordRecoveryRoute() {
  return <RequestPasswordRecoveryPage />;
}
