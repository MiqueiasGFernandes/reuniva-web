import Image from "next/image";
import Link from "next/link";
import coralDot from "../../assets/coral-dot.svg";
import {
  RequestPasswordResetFlow,
  ResetPasswordFlow,
} from "../organisms/password-recovery-flow/password-recovery-flow";
import authStyles from "../login-page.module.css";
import recoveryStyles from "../organisms/password-recovery-flow/password-recovery-flow.module.css";
import { AccessPageShell } from "./access-page-shell";

export function RequestPasswordRecoveryPage() {
  return (
    <AccessPageShell figmaNode="59:2" panelLabel="Recuperação de senha">
      <RequestPasswordResetFlow />
    </AccessPageShell>
  );
}

export function ResetPasswordPage({ token }: Readonly<{ token: string }>) {
  const validTokenShape = token.length >= 32 && token.length <= 128;

  return (
    <AccessPageShell figmaNode="60:61" panelLabel="Redefinição de senha">
      {validTokenShape ? <ResetPasswordFlow token={token} /> : (
        <div className={`${authStyles.card} ${recoveryStyles.invalidCard}`} role="alert">
          <div className={authStyles.signature}><span /><span /><span /></div>
          <div className={authStyles.cardHeading}>
            <p className={authStyles.welcome}><Image src={coralDot} alt="" width={8} height={8} /> LINK INVÁLIDO</p>
            <h2>Link inválido ou incompleto</h2>
            <p>Solicite um novo link de recuperação para proteger sua conta.</p>
          </div>
          <Link className={`${authStyles.submit} ${recoveryStyles.primaryLink}`} href="/recuperar-senha">Solicitar novo link</Link>
          <div className={authStyles.signup}><span>Prefere entrar?</span><Link href="/">Voltar ao login</Link></div>
        </div>
      )}
    </AccessPageShell>
  );
}
