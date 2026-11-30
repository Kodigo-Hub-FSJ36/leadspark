import { type LeadChannel, type LeadStatus } from "@/lib/validations/panel";

export { SERVICE_LABELS } from "@/lib/validations/lead";

export const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "Nuevo",
  CONTACTED: "Contactado",
  QUALIFIED: "Calificado",
  WON: "Ganado",
  LOST: "Perdido",
};

/** Clases de la etiqueta de estado (fondo y texto). */
export const STATUS_BADGE_CLASSES: Record<LeadStatus, string> = {
  NEW: "bg-sky-100 text-sky-800",
  CONTACTED: "bg-amber-100 text-amber-800",
  QUALIFIED: "bg-violet-100 text-violet-800",
  WON: "bg-emerald-100 text-emerald-800",
  LOST: "bg-slate-200 text-slate-700",
};

export const CHANNEL_LABELS: Record<LeadChannel, string> = {
  WEB_FORM: "Formulario web",
  FACEBOOK_ADS: "Facebook / Instagram Ads",
  WHATSAPP: "WhatsApp",
  EVENT: "Evento",
  OTHER: "Otro",
};

const dateTimeFormatter = new Intl.DateTimeFormat("es-SV", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/El_Salvador",
});

/** Fecha y hora en la zona horaria de El Salvador. */
export function formatDateTime(date: Date): string {
  return dateTimeFormatter.format(date);
}

/** Duración legible en horas o días (p. ej. «5 h», «2.5 días»). */
export function formatHours(hours: number): string {
  if (hours < 48) return `${Math.round(hours * 10) / 10} h`;
  return `${Math.round((hours / 24) * 10) / 10} días`;
}
