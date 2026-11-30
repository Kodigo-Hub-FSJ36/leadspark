import { z } from "zod";

/** Servicios ofrecidos. Debe coincidir con el enum `ServiceInterest` de Prisma. */
export const SERVICES = ["SOCIAL_MEDIA", "PAID_ADS", "WEBSITE", "OTHER"] as const;
export type Service = (typeof SERVICES)[number];

export const SERVICE_LABELS: Record<Service, string> = {
  SOCIAL_MEDIA: "Gestión de redes sociales",
  PAID_ADS: "Publicidad pagada (Meta y Google Ads)",
  WEBSITE: "Sitio web o landing page",
  OTHER: "Otro / aún no lo sé",
};

export function isService(value: string): value is Service {
  return SERVICES.some((service) => service === value);
}

/** Parámetros UTM que se registran desde la URL de llegada (F4). */
export const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign"] as const;

/** Nombre del campo trampa (honeypot): invisible para personas, tentador para bots. */
export const HONEYPOT_FIELD = "website";

/** Campo que Cloudflare Turnstile usa para el token del desafío. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

/** Texto vacío o solo espacios → `undefined`; si no, el texto sin espacios extremos. */
const optionalText = (max: number, message: string) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined),
    z.string().max(max, { error: message }).optional(),
  );

/** Parámetro UTM: se recorta y se limita a caracteres seguros; si no cumple, se descarta. */
const utmValue = z.preprocess((value) => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, 100);
  return /^[\w.\-+ %]+$/u.test(trimmed) ? trimmed : undefined;
}, z.string().optional());

/**
 * Datos del formulario público de captación (F1, F2, F4).
 *
 * El correo se normaliza a minúsculas porque es la clave para detectar
 * duplicados (F5). El consentimiento es obligatorio (F2).
 */
export const leadFormSchema = z.object({
  name: z
    .string({ error: "Escribe tu nombre." })
    .trim()
    .min(2, { error: "El nombre debe tener al menos 2 caracteres." })
    .max(100, { error: "El nombre no puede superar 100 caracteres." }),
  company: optionalText(120, "El nombre de la empresa no puede superar 120 caracteres."),
  email: z
    .string({ error: "Escribe tu correo electrónico." })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Escribe un correo electrónico válido." }).max(254)),
  phone: z
    .string({ error: "Escribe tu teléfono." })
    .trim()
    .regex(/^\+?[\d\s()-]{8,20}$/u, {
      error: "Escribe un teléfono válido (8 dígitos o con código de país, p. ej. +503 7000-0000).",
      // Si el formato ya falla, no se añade el segundo mensaje.
      abort: true,
    })
    .refine((value) => value.replace(/\D/gu, "").length >= 8, {
      error: "El teléfono debe tener al menos 8 dígitos.",
    }),
  service: z.enum(SERVICES, { error: "Elige el servicio que te interesa." }),
  message: optionalText(1000, "El mensaje no puede superar 1000 caracteres."),
  consent: z.literal("on", {
    error: "Debes aceptar el aviso de privacidad para enviar tus datos.",
  }),
  utm_source: utmValue,
  utm_medium: utmValue,
  utm_campaign: utmValue,
});

export type LeadFormInput = z.infer<typeof leadFormSchema>;
