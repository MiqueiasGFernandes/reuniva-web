import { afterEach, describe, expect, it, vi } from "vitest";
import { getReunivaApiBaseUrl } from "./reuniva-api";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getReunivaApiBaseUrl", () => {
  it("usa a URL configurada sem espaços nas bordas", () => {
    vi.stubEnv("REUNIVA_API_URL", "  https://api.example.com  ");

    expect(getReunivaApiBaseUrl()).toBe("https://api.example.com");
  });

  it("usa a API local por padrão fora de produção", () => {
    vi.stubEnv("REUNIVA_API_URL", "");
    vi.stubEnv("NODE_ENV", "test");

    expect(getReunivaApiBaseUrl()).toBe("http://localhost:8000");
  });

  it("usa a API do Render por padrão em produção", () => {
    vi.stubEnv("REUNIVA_API_URL", "");
    vi.stubEnv("NODE_ENV", "production");

    expect(getReunivaApiBaseUrl()).toBe("https://reuniva-api.onrender.com");
  });
});
