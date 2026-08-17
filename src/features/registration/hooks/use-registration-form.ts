"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { registerOrganizationAction, type RegistrationActionState } from "../actions/register-organization-action";
import {
  validateRegistrationDocument,
  type RegistrationField,
  type RegistrationFieldErrors,
  type RegistrationFormInput,
} from "../schemas/registration-schema";

const initialState: RegistrationActionState = { status: "idle" };
const stepByField: Readonly<Record<RegistrationField, number>> = {
  officialName: 1, displayName: 1, slug: 1, document: 1, timezone: 1,
  institutionalEmail: 2, institutionalPhone: 2, website: 2,
  postalCode: 3, street: 3, number: 3, complement: 3, district: 3, city: 3, state: 3, country: 3,
  administratorName: 4, administratorEmail: 4, administratorPhone: 4, password: 4,
  passwordConfirmation: 4, termsAccepted: 4,
};

export function useRegistrationForm(testData?: RegistrationFormInput) {
  const [localStep, setLocalStep] = useState(1);
  const [clientFields, setClientFields] = useState<RegistrationFieldErrors>({});
  async function submitRegistration(previousState: RegistrationActionState, formData: FormData) {
    const nextState = await registerOrganizationAction(previousState, formData);
    const errorSteps = nextState.fields
      ? Object.keys(nextState.fields).map((field) => stepByField[field as RegistrationField])
      : [];
    if (errorSteps.length > 0) setLocalStep(Math.min(...errorSteps));
    return nextState;
  }

  const [state, action, isPending] = useActionState(submitRegistration, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const step = localStep;

  useEffect(() => {
    if (state.status !== "success") return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("registration-success-title")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "auto" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [state.status]);

  function continueToNextStep() {
    const fieldset = formRef.current?.querySelector<HTMLFieldSetElement>(`fieldset[data-step="${step}"]`);
    const controls = fieldset?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select");
    if (!controls || ![...controls].every((control) => control.reportValidity())) return;

    const documentControl = formRef.current?.elements.namedItem("document");
    const documentError = step === 1 && documentControl instanceof HTMLInputElement
      ? validateRegistrationDocument(documentControl.value)
      : undefined;

    setClientFields(documentError ? { document: documentError } : {});
    if (documentError) {
      if (documentControl instanceof HTMLInputElement) documentControl.focus();
      return;
    }

    setLocalStep(Math.min(step + 1, 4));
  }

  function returnToPreviousStep() {
    setLocalStep(Math.max(step - 1, 1));
  }

  function autofillForTests() {
    if (!testData || !formRef.current) return;
    for (const [name, value] of Object.entries(testData)) {
      const control = formRef.current.elements.namedItem(name);
      if (control instanceof HTMLInputElement && control.type === "checkbox") {
        control.checked = value === true;
      } else if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement) {
        control.value = String(value);
      }
    }
    setLocalStep(1);
  }

  return { formRef, state, clientFields, action, isPending, step, continueToNextStep, returnToPreviousStep, autofillForTests } as const;
}
