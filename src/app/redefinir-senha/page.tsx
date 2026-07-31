import type { Metadata } from "next";
import { ResetPasswordPage } from "@/features/auth/components/templates/password-recovery-page";

export const metadata: Metadata = {
  title: "Redefinir senha | Reuniva",
  description: "Crie uma nova senha para sua conta Reuniva.",
};

type ResetPasswordRouteProps = Readonly<{
  searchParams: Promise<{ token?: string | string[] }>;
}>;

export default async function ResetPasswordRoute({ searchParams }: ResetPasswordRouteProps) {
  const { token } = await searchParams;
  return <ResetPasswordPage token={typeof token === "string" ? token : ""} />;
}
