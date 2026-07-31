import Image from "next/image";
import { Brand } from "@/features/auth/components/atoms/brand";
import { HeroSlogan } from "@/features/auth/components/atoms/hero-slogan/hero-slogan";
import communityIcon from "@/features/auth/assets/community-icon.svg";
import coralDot from "@/features/auth/assets/coral-dot.svg";
import heroAmber from "@/features/auth/assets/hero-amber.svg";
import heroCoral from "@/features/auth/assets/hero-coral.svg";
import heroViolet from "@/features/auth/assets/hero-violet.svg";
import panelAmber from "@/features/auth/assets/panel-amber.svg";
import panelCoral from "@/features/auth/assets/panel-coral.svg";
import panelViolet from "@/features/auth/assets/panel-violet.svg";
import { RegistrationForm } from "../../organisms/registration-form/registration-form";
import type { RegistrationFormInput } from "../../../schemas/registration-schema";
import styles from "./registration-page.module.css";

export function RegistrationPage({ testData }: Readonly<{ testData?: RegistrationFormInput }>) {
  return (
    <main className={styles.page} data-figma-file="74g33Duegs3ce7H4cbiFUD" data-figma-node="50:2">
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
        <div className={styles.benefit}><span className={styles.benefitAccent} /><Image src={communityIcon} alt="" width={48} height={48} /><div><strong>Da gestão ao cuidado</strong><span>Organize com clareza. Cuide com proximidade.</span></div></div>
      </section>
      <section className={styles.panel} aria-label="Cadastro da organização">
        <Image className={`${styles.atmosphere} ${styles.panelAmber}`} src={panelAmber} alt="" width={316} height={316} />
        <Image className={`${styles.atmosphere} ${styles.panelCoral}`} src={panelCoral} alt="" width={484} height={484} />
        <Image className={`${styles.atmosphere} ${styles.panelViolet}`} src={panelViolet} alt="" width={620} height={620} />
        <div className={styles.card}><div className={styles.signature}><span /><span /><span /></div><RegistrationForm testData={testData} /></div>
      </section>
    </main>
  );
}
