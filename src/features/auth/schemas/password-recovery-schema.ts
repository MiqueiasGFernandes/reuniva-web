export type PasswordRecoveryEmailInput = Readonly<{ email: string }>;
export type PasswordResetFormInput = Readonly<{
  token: string;
  newPassword: string;
  passwordConfirmation: string;
}>;
export type PasswordResetRequest = Readonly<{
  token: string;
  new_password: string;
}>;

export type PasswordRecoveryEmailFieldErrors = Partial<Record<keyof PasswordRecoveryEmailInput, string>>;
export type PasswordResetFieldErrors = Partial<Record<keyof PasswordResetFormInput, string>>;

export type PasswordRecoveryEmailValidation =
  | Readonly<{ ok: true; data: PasswordRecoveryEmailInput }>
  | Readonly<{ ok: false; fields: PasswordRecoveryEmailFieldErrors }>;

export type PasswordResetValidation =
  | Readonly<{ ok: true; data: PasswordResetRequest }>
  | Readonly<{ ok: false; fields: PasswordResetFieldErrors }>;

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validatePasswordRecoveryEmail(
  input: PasswordRecoveryEmailInput,
): PasswordRecoveryEmailValidation {
  const email = input.email.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { ok: false, fields: { email: "Digite um endereço de e-mail válido." } };
  }

  return { ok: true, data: { email } };
}

export function validatePasswordResetInput(
  input: PasswordResetFormInput,
): PasswordResetValidation {
  const fields: PasswordResetFieldErrors = {};

  if (input.token.length < 32 || input.token.length > 128) {
    fields.token = "O link de redefinição é inválido ou está incompleto.";
  }

  if (input.newPassword.length < 10 || input.newPassword.length > 128) {
    fields.newPassword = "A senha deve ter entre 10 e 128 caracteres.";
  }

  if (!fields.newPassword && input.passwordConfirmation !== input.newPassword) {
    fields.passwordConfirmation = "As senhas informadas são diferentes.";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    data: { token: input.token, new_password: input.newPassword },
  };
}
