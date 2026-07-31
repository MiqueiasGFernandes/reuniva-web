"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileAction = "login" | "registration" | "password_recovery";

type TurnstileApi = Readonly<{
  render: (
    container: HTMLElement,
    options: Readonly<{
      sitekey: string;
      action: TurnstileAction;
      size: "flexible";
      theme: "auto";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }>,
  ) => string;
  remove: (widgetId: string) => void;
}>;

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function TurnstileWidget({ action }: Readonly<{ action: TurnstileAction }>) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!siteKey || !scriptReady || !containerRef.current || !window.turnstile) return;

    const turnstile = window.turnstile;
    const widgetId = turnstile.render(containerRef.current, {
      sitekey: siteKey,
      action,
      size: "flexible",
      theme: "auto",
      callback: setToken,
      "expired-callback": () => setToken(""),
      "error-callback": () => setToken(""),
    });

    return () => turnstile.remove(widgetId);
  }, [action, scriptReady, siteKey]);

  if (!siteKey && process.env.NODE_ENV !== "production") {
    return <input type="hidden" name="captchaToken" value="test-token" />;
  }

  if (!siteKey) {
    return <p role="alert">A verificação de segurança está indisponível.</p>;
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onReady={() => setScriptReady(true)}
      />
      <div ref={containerRef} />
      <input type="hidden" name="captchaToken" value={token} />
    </>
  );
}
