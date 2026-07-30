import Image, { type StaticImageData } from "next/image";
import eyeIcon from "../../assets/eye-icon.svg";
import styles from "../login-page.module.css";

type LoginFieldProps = Readonly<{
  id: "email" | "password";
  label: string;
  type: "email" | "password" | "text";
  autoComplete: "email" | "current-password";
  error?: string;
  icon: StaticImageData;
  placeholder: string;
  autoFocus?: boolean;
  passwordVisible?: boolean;
  onTogglePassword?: () => void;
}>;

export function LoginField({
  id,
  label,
  type,
  autoComplete,
  error,
  icon,
  placeholder,
  autoFocus,
  passwordVisible,
  onTogglePassword,
}: LoginFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.inputShell}>
        <Image className={styles.inputIcon} src={icon} alt="" width={20} height={20} />
        <input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          autoFocus={autoFocus}
          required
          maxLength={id === "email" ? 254 : 128}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        {onTogglePassword ? (
          <button
            className={styles.passwordToggle}
            type="button"
            onClick={onTogglePassword}
            aria-label={passwordVisible ? "Ocultar senha" : "Exibir senha"}
            aria-pressed={passwordVisible}
          >
            <Image src={eyeIcon} alt="" width={20} height={20} />
          </button>
        ) : null}
      </div>
      {error ? <p className={styles.fieldError} id={errorId}>{error}</p> : null}
    </div>
  );
}
