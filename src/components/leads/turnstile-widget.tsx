"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

import { TURNSTILE_FIELD } from "@/lib/validations/lead";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileWidgetProps = {
  siteKey: string;
};

/** `true` si el script de Turnstile ya está cargado (p. ej. al volver a montar). */
function isTurnstileLoaded(): boolean {
  return typeof window !== "undefined" && window.turnstile !== undefined;
}

/**
 * CAPTCHA de Cloudflare Turnstile (F3), renderizado de forma explícita.
 *
 * El token resultante viaja en un input oculto con el nombre que espera el
 * servidor. Cada token es de un solo uso: el formulario vuelve a montar este
 * componente (cambiando su `key`) en cada envío para obtener uno nuevo.
 *
 * El widget se crea y se elimina en el mismo efecto, de modo que el doble
 * montaje de React en desarrollo (Strict Mode) y los remontajes funcionan igual.
 */
export function TurnstileWidget({ siteKey }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isScriptReady, setIsScriptReady] = useState(isTurnstileLoaded);
  const [token, setToken] = useState("");

  useEffect(() => {
    const container = containerRef.current;
    const turnstile = window.turnstile;
    if (!isScriptReady || !container || !turnstile) return;

    const widgetId = turnstile.render(container, {
      sitekey: siteKey,
      theme: "light",
      language: "es",
      action: "lead_form",
      callback: setToken,
      "expired-callback": () => setToken(""),
      "error-callback": () => setToken(""),
    });

    return () => {
      if (widgetId !== undefined) turnstile.remove(widgetId);
    };
  }, [isScriptReady, siteKey]);

  return (
    <>
      <Script
        id="cf-turnstile"
        src={SCRIPT_URL}
        strategy="afterInteractive"
        onReady={() => setIsScriptReady(true)}
      />
      <div ref={containerRef} className="min-h-16" />
      <input type="hidden" name={TURNSTILE_FIELD} value={token} />
    </>
  );
}
