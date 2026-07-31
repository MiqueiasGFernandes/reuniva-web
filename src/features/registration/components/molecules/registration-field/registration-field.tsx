import type { ComponentProps, InputEvent } from "react";
import { registrationMasks, type RegistrationMask } from "../../../masks/registration-masks";
import styles from "./registration-field.module.css";

type Props = Readonly<{
  label: string;
  name: string;
  error?: string;
  className?: string;
  mask?: RegistrationMask;
}> & Omit<ComponentProps<"input">, "name" | "id" | "className">;

export function RegistrationField({ label, name, error, className, mask, onInput, ...inputProps }: Props) {
  const errorId = `${name}-error`;

  function applyMask(event: InputEvent<HTMLInputElement>) {
    if (mask) event.currentTarget.value = registrationMasks[mask](event.currentTarget.value);
    onInput?.(event);
  }

  return (
    <div className={`${styles.field} ${className ?? ""}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onInput={applyMask} {...inputProps} />
      {error && <span className={styles.error} id={errorId}>{error}</span>}
    </div>
  );
}
