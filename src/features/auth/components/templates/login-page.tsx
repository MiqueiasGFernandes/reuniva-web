import { Brand } from "../atoms/brand";
import Link from "next/link";
import { HeroSlogan } from "../atoms/hero-slogan/hero-slogan";
import { LoginForm } from "../organisms/login-form";
import styles from "../login-page.module.css";

export function LoginPage() {
  return (
    <main className={styles.page} data-figma-file="74g33Duegs3ce7H4cbiFUD" data-figma-node="10:2">
      <section className={styles.hero} aria-labelledby="hero-title">
        <Image className={`${styles.atmosphere} ${styles.heroAmber}`} src={heroAmber} alt="" width={334} height={334} />
        <Image className={`${styles.atmosphere} ${styles.heroCoral}`} src={heroCoral} alt="" width={580} height={580} />
        <Image className={`${styles.atmosphere} ${styles.heroViolet}`} src={heroViolet} alt="" width={610} height={610} />
        <Brand />
        <div className={styles.heroCopy}>
          <p className={styles.pill}><Image src={coralDot} alt="" width={8} height={8} /> GESTÃO QUE UNE</p>
          <HeroSlogan />
          <p>Centralize pessoas, ministérios, eventos e contribuições para aproximar lideranças, fortalecer vínculos e cuidar de cada pessoa.</p>
        </div>
        <div className={styles.benefit}>
          <span className={styles.benefitAccent} />
          <Image src={communityIcon} alt="" width={48} height={48} />
          <div><strong>Da gestão ao cuidado</strong><span>Organize com clareza. Cuide com proximidade.</span></div>
        </div>
      </section>

      <section className={styles.panel} aria-label="Formulário de acesso">
        <Image className={`${styles.atmosphere} ${styles.panelAmber}`} src={panelAmber} alt="" width={316} height={316} />
        <Image className={`${styles.atmosphere} ${styles.panelCoral}`} src={panelCoral} alt="" width={484} height={484} />
        <Image className={`${styles.atmosphere} ${styles.panelViolet}`} src={panelViolet} alt="" width={620} height={620} />
        <div className={styles.card}>
          <div className={styles.signature}><span /><span /><span /></div>
          <div className={styles.cardHeading}>
            <p className={styles.welcome}><Image src={coralDot} alt="" width={8} height={8} /> BEM-VINDO DE VOLTA</p>
            <h2>Entre na sua conta</h2>
            <p>Acesse o Reuniva e continue transformando gestão em cuidado.</p>
          </div>
          <LoginForm />
          <div className={styles.signup}><span>Sua organização ainda não usa o Reuniva?</span><Link href="/cadastro">Cadastre-se</Link></div>
        </div>
      </section>
    </main>
  );
}
import Image from "next/image";
import communityIcon from "../../assets/community-icon.svg";
import coralDot from "../../assets/coral-dot.svg";
import heroAmber from "../../assets/hero-amber.svg";
import heroCoral from "../../assets/hero-coral.svg";
import heroViolet from "../../assets/hero-violet.svg";
import panelAmber from "../../assets/panel-amber.svg";
import panelCoral from "../../assets/panel-coral.svg";
import panelViolet from "../../assets/panel-violet.svg";
