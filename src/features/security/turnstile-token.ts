export function readTurnstileToken(formData: FormData): string | null {
  const token = String(formData.get("captchaToken") ?? "").trim();
  return token.length >= 1 && token.length <= 2048 ? token : null;
}
