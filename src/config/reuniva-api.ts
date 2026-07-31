const DEVELOPMENT_API_BASE_URL = "http://localhost:8000";
const PRODUCTION_API_BASE_URL = "https://reuniva-api.onrender.com";

export function getReunivaApiBaseUrl(): string {
  const configuredUrl = process.env.REUNIVA_API_URL?.trim();
  if (configuredUrl) return configuredUrl;

  return process.env.NODE_ENV === "production"
    ? PRODUCTION_API_BASE_URL
    : DEVELOPMENT_API_BASE_URL;
}
