import "server-only";

/**
 * IP del visitante a partir de las cabeceras que fija la plataforma de
 * despliegue (`x-forwarded-for` en Vercel). Solo se usa para el límite de envíos
 * y para Turnstile; nunca se guarda en claro.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;

  const realIp = headers.get("x-real-ip")?.trim();
  return realIp ? realIp : "unknown";
}
