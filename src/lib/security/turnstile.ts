import "server-only";

import { z } from "zod";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const VERIFY_TIMEOUT_MS = 5000;

/** Respuesta de Cloudflare. Se trata como `unknown` hasta validarla. */
const siteverifyResponseSchema = z.object({
  success: z.boolean(),
  "error-codes": z.array(z.string()).optional(),
});

/**
 * Verifica en el servidor el token del CAPTCHA (F3). Validarlo solo en el
 * navegador no sirve: un bot puede enviar el formulario sin pasar por el widget.
 * Cada token es de un solo uso.
 */
export async function verifyTurnstileToken(token: string, ip: string): Promise<boolean> {
  const secret = process.env["TURNSTILE_SECRET_KEY"];
  if (!secret) {
    throw new Error("TURNSTILE_SECRET_KEY no está definida. Revisa tu archivo .env.");
  }
  if (token === "") return false;

  const body = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);

  const response = await fetch(VERIFY_URL, {
    method: "POST",
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
  });
  const json: unknown = await response.json().catch(() => null);
  const parsed = siteverifyResponseSchema.safeParse(json);

  return response.ok && parsed.success && parsed.data.success;
}
