import Image from "next/image";
import Link from "next/link";
import confirmationCheck from "../../../assets/confirmation-check.svg";
import styles from "./registration-success.module.css";

export function RegistrationSuccess() {
  return (
    <section
      className={styles.success}
      role="status"
      aria-live="polite"
      aria-labelledby="registration-success-title"
      data-registration-success
      data-figma-node="56:2"
    >
      <div className={styles.icon} aria-hidden="true">
        <Image src={confirmationCheck} alt="" width={32} height={32} />
      </div>
      <p className={styles.eyebrow}><span />ORGANIZAÇÃO CRIADA</p>
      <h1 id="registration-success-title" tabIndex={-1}>Organização criada!</h1>
      <p className={styles.description}>
        Enviamos um link de verificação para o e-mail do administrador. Confirme o endereço para ativar seu acesso.
      </p>
      <div className={styles.verification}>
        <strong>E-mail de verificação enviado</strong>
        <p className={styles.status}>Status: aguardando confirmação</p>
        <p>O link é válido por 24 horas.</p>
      </div>
      <Link className={styles.login} href="/">Voltar ao login</Link>
      <p className={styles.guidance}>Depois da confirmação, você poderá acessar a Reuniva.</p>
    </section>
  );
}
