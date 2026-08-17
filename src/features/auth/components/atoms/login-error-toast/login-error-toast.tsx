"use client";

import { useEffect, useState } from "react";
import styles from "./login-error-toast.module.css";

type LoginErrorToastProps = {
  message: string;
};

const AUTO_DISMISS_DELAY_MS = 3_000;

export function LoginErrorToast({ message }: LoginErrorToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const dismissTimeout = window.setTimeout(() => {
      setIsVisible(false);
    }, AUTO_DISMISS_DELAY_MS);

    return () => window.clearTimeout(dismissTimeout);
  }, []);

  if (!isVisible) return null;

  return (
    <div className={styles.toast} role="alert" aria-live="assertive" aria-atomic="true">
      <span className={styles.indicator} aria-hidden="true">!</span>
      <div className={styles.content}>
        <strong>Não foi possível entrar</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}
