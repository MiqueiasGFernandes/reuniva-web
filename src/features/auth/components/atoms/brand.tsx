import Image from "next/image";
import styles from "../login-page.module.css";

export function Brand() {
  return (
    <div className={styles.brand} aria-label="Reuniva">
      <Image className={styles.brandMark} src="/logo.png" alt="" width={71} height={48} priority />
      <span>Reuniva</span>
    </div>
  );
}
