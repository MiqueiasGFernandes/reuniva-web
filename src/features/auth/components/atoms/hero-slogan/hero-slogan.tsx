import styles from "./hero-slogan.module.css";

export function HeroSlogan() {
  return (
    <h1 id="hero-title" className={styles.slogan}>
      <span className={styles.line}>A missão une</span>
      <span className={styles.line}>
        A <span className={styles.highlight}>Reuniva</span> organiza
      </span>
    </h1>
  );
}
