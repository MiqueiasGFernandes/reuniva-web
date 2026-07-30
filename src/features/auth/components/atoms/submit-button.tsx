"use client";

import styles from "../login-page.module.css";

type SubmitButtonProps = Readonly<{ pending: boolean }>;

export function SubmitButton({ pending }: SubmitButtonProps) {
  return (
    <button className={styles.submit} type="submit" disabled={pending}>
      {pending ? "Entrando…" : "Entrar"}
    </button>
  );
}
