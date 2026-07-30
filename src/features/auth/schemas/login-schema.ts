export type LoginInput = Readonly<{
  email: string;
  password: string;
}>;

type LoginFieldErrors = Partial<Record<keyof LoginInput, string>>;

export type LoginValidationResult =
  | Readonly<{ ok: true; data: LoginInput }>
  | Readonly<{ ok: false; fields: LoginFieldErrors }>;

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateLoginInput(input: LoginInput): LoginValidationResult {
  const email = input.email.trim().toLowerCase();
  const fields: LoginFieldErrors = {};

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    fields.email = "Informe um e-mail válido.";
  }

  if (input.password.length < 1 || input.password.length > 128) {
    fields.password = input.password.length === 0
      ? "Informe sua senha."
      : "A senha deve ter no máximo 128 caracteres.";
  }

  if (Object.keys(fields).length > 0) {
    return { ok: false, fields };
  }

  return { ok: true, data: { email, password: input.password } };
}
