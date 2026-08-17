"use client";

import Link from "next/link";
import { TurnstileWidget } from "@/features/security/components/turnstile-widget";
import { useLoginForm } from "../../hooks/use-login-form";
import emailIcon from "../../assets/email-icon.svg";
import lockIcon from "../../assets/lock-icon.svg";
import { LoginErrorToast } from "../atoms/login-error-toast/login-error-toast";
import { SubmitButton } from "../atoms/submit-button";
import { LoginField } from "../molecules/login-field";
import styles from "../login-page.module.css";

export function LoginForm() {
  const { state, action, isPending, showPassword, togglePasswordVisibility } = useLoginForm();

  return (
    <form className={styles.form} action={action} noValidate>
      <LoginField
        id="email"
        label="E-mail"
        type="email"
        autoComplete="email"
        icon={emailIcon}
        placeholder="voce@exemplo.com"
        autoFocus
        error={state.fields?.email}
      />
      <LoginField
        id="password"
        label="Senha"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        icon={lockIcon}
        placeholder="Digite sua senha"
        passwordVisible={showPassword}
        onTogglePassword={togglePasswordVisibility}
        error={state.fields?.password}
      />
      <div className={styles.options}>
        <label className={styles.remember}>
          <input type="checkbox" />
          <span>Lembrar de mim</span>
        </label>
        <Link className={styles.secondaryAction} href="/recuperar-senha">Esqueci minha senha</Link>
      </div>
      <TurnstileWidget action="login" />
      <SubmitButton pending={isPending} />
      {!isPending && state.status === "error" && state.message ? (
        <LoginErrorToast key={state.submission} message={state.message} />
      ) : null}
      {state.status === "success" && state.message ? (
        <p className={styles.success} role="status" aria-live="polite">{state.message}</p>
      ) : null}
    </form>
  );
}
