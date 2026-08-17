"use client";

import Link from "next/link";
import { TurnstileWidget } from "@/features/security/components/turnstile-widget";
import { RegistrationTimeZone, registrationTimeZoneOptions } from "../../../enums/registration-time-zone";
import { RegistrationField } from "../../molecules/registration-field/registration-field";
import { RegistrationProgress } from "../../molecules/registration-progress/registration-progress";
import { RegistrationSuccess } from "../registration-success/registration-success";
import { useRegistrationForm } from "../../../hooks/use-registration-form";
import type { RegistrationFormInput } from "../../../schemas/registration-schema";
import styles from "./registration-form.module.css";

const stepCopy = {
  1: ["CADASTRO DA ORGANIZAÇÃO", "Configure sua organização", "Comece com os dados essenciais. Você poderá completar e ajustar essas informações depois."],
  2: ["CONTATO INSTITUCIONAL", "Como podemos encontrar vocês?", "Informe os canais oficiais da organização. O site é opcional e poderá ser adicionado depois."],
  3: ["ENDEREÇO DA SEDE", "Onde fica a sede?", "Cadastre o endereço da congregação principal que será criada com a organização."],
  4: ["ADMINISTRADOR INICIAL", "Crie seu acesso", "Defina o primeiro administrador. Enviaremos a verificação para o e-mail informado."],
} as const;

export function RegistrationForm({ testData }: Readonly<{ testData?: RegistrationFormInput }>) {
  const { formRef, state, clientFields, action, isPending, step, continueToNextStep, returnToPreviousStep, autofillForTests } = useRegistrationForm(testData);
  const fields = { ...state.fields, ...clientFields };
  const values = state.values ?? {};
  const copy = stepCopy[step as keyof typeof stepCopy];

  if (state.status === "success") {
    return <RegistrationSuccess />;
  }

  return (
    <form ref={formRef} action={action} className={styles.form} noValidate>
      <header className={styles.heading}><p className={styles.eyebrow}><span />{copy[0]}</p><h1>{copy[1]}</h1><p>{copy[2]}</p></header>
      <RegistrationProgress step={step} />
      {testData && <button type="button" className={styles.testAutofill} onClick={autofillForTests}>Preencher com dados de teste</button>}

      <fieldset data-step="1" hidden={step !== 1} className={styles.fields}>
        <legend className={styles.srOnly}>Dados da organização</legend>
        <RegistrationField label="Nome oficial" name="officialName" defaultValue={values.officialName} placeholder="Ex.: Igreja Batista Central de Jundiaí" minLength={3} maxLength={150} required autoFocus error={fields.officialName} />
        <RegistrationField label="Nome de exibição" name="displayName" defaultValue={values.displayName} placeholder="Ex.: Igreja Batista Central" minLength={2} maxLength={100} required error={fields.displayName} />
        <RegistrationField label="URL personalizada" name="slug" defaultValue={values.slug} placeholder="reuniva.com.br/sua-organizacao" pattern="[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*" minLength={3} maxLength={60} required error={fields.slug} />
        <RegistrationField label="CNPJ (opcional)" name="document" defaultValue={values.document} placeholder="00.000.000/0000-00" inputMode="numeric" maxLength={18} mask="cnpj" error={fields.document} />
        <label className={styles.selectField}>Fuso horário<select name="timezone" defaultValue={values.timezone ?? RegistrationTimeZone.Brasilia} required aria-invalid={Boolean(fields.timezone)}>{registrationTimeZoneOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select>{fields.timezone && <span className={styles.error}>{fields.timezone}</span>}</label>
      </fieldset>

      <fieldset data-step="2" hidden={step !== 2} className={styles.fields}>
        <legend className={styles.srOnly}>Contato institucional</legend>
        <RegistrationField label="E-mail institucional" name="institutionalEmail" defaultValue={values.institutionalEmail} type="email" placeholder="contato@igreja.com.br" maxLength={254} required error={fields.institutionalEmail} />
        <RegistrationField label="Telefone institucional" name="institutionalPhone" defaultValue={values.institutionalPhone} type="tel" inputMode="tel" placeholder="+55 (11) 99999-9999" maxLength={19} mask="phone" required error={fields.institutionalPhone} />
        <RegistrationField label="Site (opcional)" name="website" defaultValue={values.website} type="url" placeholder="https://igreja.com.br" maxLength={2048} error={fields.website} />
      </fieldset>

      <fieldset data-step="3" hidden={step !== 3} className={`${styles.fields} ${styles.addressGrid}`}>
        <legend className={styles.srOnly}>Endereço da sede</legend>
        <RegistrationField label="CEP" name="postalCode" defaultValue={values.postalCode} inputMode="numeric" placeholder="13200-000" maxLength={9} mask="postalCode" required error={fields.postalCode} />
        <RegistrationField label="Logradouro" name="street" defaultValue={values.street} placeholder="Rua das Igrejas" maxLength={200} required error={fields.street} />
        <RegistrationField label="Número" name="number" defaultValue={values.number} placeholder="100" maxLength={30} required error={fields.number} />
        <RegistrationField label="Complemento (opcional)" name="complement" defaultValue={values.complement} placeholder="Sala 2" maxLength={100} error={fields.complement} />
        <RegistrationField label="Bairro" name="district" defaultValue={values.district} placeholder="Centro" maxLength={100} required error={fields.district} />
        <RegistrationField label="Cidade" name="city" defaultValue={values.city} placeholder="Jundiaí" maxLength={100} required error={fields.city} />
        <RegistrationField label="Estado" name="state" defaultValue={values.state} placeholder="SP" maxLength={50} required error={fields.state} />
        <RegistrationField label="País" name="country" defaultValue={values.country} placeholder="BR" maxLength={2} required error={fields.country} />
      </fieldset>

      <fieldset data-step="4" hidden={step !== 4} className={`${styles.fields} ${styles.compactFields}`}>
        <legend className={styles.srOnly}>Dados do administrador</legend>
        <RegistrationField label="Nome completo" name="administratorName" defaultValue={values.administratorName} placeholder="Ex.: João da Silva" maxLength={150} required error={fields.administratorName} />
        <RegistrationField label="E-mail" name="administratorEmail" defaultValue={values.administratorEmail} type="email" placeholder="joao@igreja.com.br" maxLength={254} required error={fields.administratorEmail} />
        <RegistrationField label="Telefone" name="administratorPhone" defaultValue={values.administratorPhone} type="tel" inputMode="tel" placeholder="+55 (11) 99999-9999" maxLength={19} mask="phone" required error={fields.administratorPhone} />
        <RegistrationField label="Senha" name="password" type="password" placeholder="Mínimo de 10 caracteres" minLength={10} maxLength={128} required autoComplete="new-password" error={fields.password} />
        <RegistrationField label="Confirmar senha" name="passwordConfirmation" type="password" placeholder="Repita a senha" minLength={10} maxLength={128} required autoComplete="new-password" error={fields.passwordConfirmation} />
        <label className={styles.terms}><input type="checkbox" name="termsAccepted" defaultChecked={values.termsAccepted} required aria-invalid={Boolean(fields.termsAccepted)} /><span>Li e aceito os Termos de Uso e a Política de Privacidade.</span></label>
        {fields.termsAccepted && <span className={styles.error}>{fields.termsAccepted}</span>}
        <TurnstileWidget action="registration" />
      </fieldset>

      {state.status === "error" && state.message && <p className={styles.formError} role="alert">{state.message}</p>}
      {step < 4 ? <button type="button" className={styles.primary} onClick={continueToNextStep}>Continuar</button> : <button type="submit" className={styles.primary} disabled={isPending}>{isPending ? "Criando organização…" : "Criar organização"}</button>}
      <div className={styles.secondary}>{step === 1 ? <><span>Já possui uma conta?</span><Link href="/">Entrar</Link></> : <button type="button" onClick={returnToPreviousStep}>Voltar</button>}</div>
    </form>
  );
}
