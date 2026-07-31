import styles from "./registration-progress.module.css";

const names = ["Organização", "Contato", "Endereço", "Administrador"] as const;

export function RegistrationProgress({ step }: Readonly<{ step: number }>) {
  return (
    <div className={styles.progress} aria-label={`Etapa ${step} de 4: ${names[step - 1]}`}>
      <div className={styles.labels}><strong>ETAPA {step} DE 4</strong><span>{names[step - 1]}</span></div>
      <div className={styles.track} aria-hidden="true">
        {names.map((name, index) => <span className={index < step ? styles.complete : undefined} key={name} />)}
      </div>
    </div>
  );
}
