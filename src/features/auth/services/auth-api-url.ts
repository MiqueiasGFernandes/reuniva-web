export function getAuthApiBaseUrl(): string {
  const configuredUrl = process.env.REUNIVA_API_URL?.trim();
  if (configuredUrl) return configuredUrl;
  if (process.env.NODE_ENV !== "production") return "http://localhost:8000";
  throw new Error("REUNIVA_API_URL must be configured in production.");
}
