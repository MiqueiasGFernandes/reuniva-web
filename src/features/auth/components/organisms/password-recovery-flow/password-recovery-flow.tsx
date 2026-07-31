"use client";

import Image from "next/image";
import Link from "next/link";
import { TurnstileWidget } from "@/features/security/components/turnstile-widget";
import coralDot from "../../../assets/coral-dot.svg";
import emailIcon from "../../../assets/email-icon.svg";
import eyeIcon from "../../../assets/eye-icon.svg";
import lockIcon from "../../../assets/lock-icon.svg";
import successIcon from "../../../assets/success-icon.svg";
import { useRequestPasswordResetForm } from "../../../hooks/use-request-password-reset-form";
import { useResetPasswordForm } from "../../../hooks/use-reset-password-form";
import authStyles from "../../login-page.module.css";
import styles from "./password-recovery-flow.module.css";

function Signature() {
  return <div className={authStyles.signature}><span /><span /><span /></div>;
}

function Eyebrow({ children }: Readonly<{ children: string }>) {
  return <p className={authStyles.welcome}><Image src={coralDot} alt="" width={8} height={8} /> {children}</p>;
}

function ReturnToLogin({ prompt }: Readonly<{ prompt: string }>) {
  return <div className={authStyles.signup}><span>{prompt}</span><Link href="/">Voltar ao login</Link></div>;
}

export function RequestPasswordResetFlow() {
  const { state, action, isPending } = useRequestPasswordResetForm();

  if (state.status === "success" && state.email) {
    return (
      <div className={authStyles.card} role="status" aria-live="polite" data-figma-node="60:36">
        <Signature />
        <div className={authStyles.cardHeading}>
          <Eyebrow>LINK ENVIADO</Eyebrow>
          <h2 id="password-recovery-status-title" tabIndex={-1}>Confira seu e-mail</h2>
          <p>Se a conta existir, enviaremos as instruções. O link é seguro e expira em 1 hora.</p>
        </div>
        <div className={styles.summaryGroup}>
          <strong>Enviado para</strong>
          <div className={styles.summary}><Image src={emailIcon} alt="" width={20} height={20} /><span>{state.email}</span></div>
        </div>
        <Link className={`${authStyles.submit} ${styles.primaryLink}`} href="/">Voltar ao login</Link>
        <form className={styles.resend} action={action}>
          <input type="hidden" name="email" value={state.email} />
          <TurnstileWidget action="password_recovery" />
          <span>Não recebeu o e-mail?</span>
          <button className={styles.inlineAction} type="submit" disabled={isPending}>
            {isPending ? "Reenviando…" : "Reenviar link"}
          </button>
        </form>
      </div>
    );
  }

  const invalidEmail = Boolean(state.fields?.email);

  return (
    <div className={authStyles.card} data-figma-node={invalidEmail ? "63:40" : "59:35"}>
      <Signature />
      <div className={authStyles.cardHeading}>
        <Eyebrow>{invalidEmail ? "VERIFIQUE O E-MAIL" : "RECUPERAÇÃO DE SENHA"}</Eyebrow>
        <h2>{invalidEmail ? "Revise o e-mail" : "Recupere seu acesso"}</h2>
        <p>{invalidEmail
          ? "O endereço informado parece incompleto. Corrija-o para receber o link de redefinição."
          : "Informe o e-mail da sua conta para receber um link seguro de redefinição."}</p>
      </div>
      <form className={authStyles.form} action={action} noValidate>
        <div className={authStyles.field}>
          <label htmlFor="recovery-email">E-mail</label>
          <div className={authStyles.inputShell}>
            <Image className={authStyles.inputIcon} src={emailIcon} alt="" width={20} height={20} />
            <input
              id="recovery-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@exemplo.com"
              defaultValue={state.email}
              autoFocus
              required
              maxLength={254}
              aria-invalid={invalidEmail || undefined}
              aria-describedby={invalidEmail ? "recovery-email-error" : undefined}
            />
          </div>
          {state.fields?.email ? <p className={authStyles.fieldError} id="recovery-email-error">{state.fields.email}</p> : null}
        </div>
        <TurnstileWidget action="password_recovery" />
        <button className={authStyles.submit} type="submit" disabled={isPending}>
          {isPending ? "Enviando…" : "Enviar link"}
        </button>
        {state.message && !state.fields?.email ? <p className={styles.feedback} role="alert">{state.message}</p> : null}
      </form>
      <ReturnToLogin prompt="Lembrou sua senha?" />
    </div>
  );
}

export function ResetPasswordFlow({ token }: Readonly<{ token: string }>) {
  const {
    state,
    action,
    isPending,
    newPasswordVisible,
    confirmationVisible,
    toggleNewPassword,
    toggleConfirmation,
  } = useResetPasswordForm();

  if (state.status === "success") {
    return (
      <div className={authStyles.card} role="status" aria-live="polite" data-figma-node="62:35">
        <Signature />
        <div className={authStyles.cardHeading}>
          <Eyebrow>SENHA ALTERADA</Eyebrow>
          <h2 id="password-reset-status-title" tabIndex={-1}>Senha atualizada</h2>
          <p>Seu acesso foi protegido. Entre novamente usando a nova senha.</p>
        </div>
        <div className={styles.summaryGroup}>
          <strong>Tudo certo</strong>
          <div className={styles.summary}><span>Senha redefinida com segurança</span><Image src={successIcon} alt="" width={20} height={20} /></div>
        </div>
        <Link className={`${authStyles.submit} ${styles.primaryLink}`} href="/">Entrar na Reuniva</Link>
        <ReturnToLogin prompt="Sua conta está pronta." />
      </div>
    );
  }

  const passwordsMismatch = Boolean(state.fields?.passwordConfirmation);

  return (
    <div className={authStyles.card} data-figma-node={passwordsMismatch ? "64:37" : "60:94"}>
      <Signature />
      <div className={authStyles.cardHeading}>
        <Eyebrow>{passwordsMismatch ? "VERIFIQUE AS SENHAS" : "NOVA SENHA"}</Eyebrow>
        <h2>{passwordsMismatch ? "As senhas não coincidem" : "Crie uma nova senha"}</h2>
        <p>{passwordsMismatch
          ? "Confira os dois campos e tente novamente."
          : "Escolha uma senha forte e diferente das que você já utiliza."}</p>
      </div>
      <form className={authStyles.form} action={action} noValidate>
        <input type="hidden" name="token" value={token} />
        <PasswordField
          id="newPassword"
          label="Nova senha"
          placeholder="Digite sua nova senha"
          visible={newPasswordVisible}
          onToggle={toggleNewPassword}
          error={state.fields?.newPassword}
          autoFocus
        />
        <PasswordField
          id="passwordConfirmation"
          label="Confirmar nova senha"
          placeholder="Repita sua nova senha"
          visible={confirmationVisible}
          onToggle={toggleConfirmation}
          error={state.fields?.passwordConfirmation}
          withLock
        />
        <p className={styles.helper}>Use 10+ caracteres. Evite reutilizar uma senha anterior.</p>
        <button className={authStyles.submit} type="submit" disabled={isPending}>
          {isPending ? "Redefinindo…" : "Redefinir senha"}
        </button>
        {state.message ? <p className={styles.feedback} role="alert">{state.message}</p> : null}
      </form>
      <ReturnToLogin prompt="Prefere entrar?" />
    </div>
  );
}

type PasswordFieldProps = Readonly<{
  id: "newPassword" | "passwordConfirmation";
  label: string;
  placeholder: string;
  visible: boolean;
  onToggle: () => void;
  error?: string;
  autoFocus?: boolean;
  withLock?: boolean;
}>;

function PasswordField({ id, label, placeholder, visible, onToggle, error, autoFocus, withLock }: PasswordFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={authStyles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={authStyles.inputShell}>
        {withLock ? <Image className={authStyles.inputIcon} src={lockIcon} alt="" width={20} height={20} /> : null}
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          placeholder={placeholder}
          autoFocus={autoFocus}
          required
          minLength={10}
          maxLength={128}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button
          className={authStyles.passwordToggle}
          type="button"
          onClick={onToggle}
          aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Exibir ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          <Image src={eyeIcon} alt="" width={20} height={20} />
        </button>
      </div>
      {error ? <p className={authStyles.fieldError} id={errorId}>{error}</p> : null}
    </div>
  );
}
