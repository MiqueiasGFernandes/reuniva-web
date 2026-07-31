import Link from "next/link";
import Image from "next/image";
import coralDot from "../../assets/coral-dot.svg";
import { LoginForm } from "../organisms/login-form";
import { AccessPageShell } from "./access-page-shell";
import styles from "../login-page.module.css";

export function LoginPage() {
  return (
    <AccessPageShell figmaNode="10:2" panelLabel="Formulário de acesso">
      <div className={styles.card}>
        <div className={styles.signature}><span /><span /><span /></div>
        <div className={styles.cardHeading}>
          <p className={styles.welcome}><Image src={coralDot} alt="" width={8} height={8} /> BEM-VINDO DE VOLTA</p>
          <h2>Entre na sua conta</h2>
          <p>Acesse o Reuniva e continue transformando gestão em cuidado.</p>
        </div>
        <LoginForm />
        <div className={styles.signup}><span>Sua organização ainda não usa o Reuniva?</span><Link href="/cadastro">Cadastre-se</Link></div>
      </div>
    </AccessPageShell>
  );
}
