import { z } from "zod";

import { SERVICES } from "./lead";

/** Estados del embudo. Debe coincidir con el enum `LeadStatus` de Prisma. */
export const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "LOST"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Canales de origen. Debe coincidir con el enum `LeadChannel` de Prisma. */
export const LEAD_CHANNELS = ["WEB_FORM", "FACEBOOK_ADS", "WHATSAPP", "EVENT", "OTHER"] as const;
export type LeadChannel = (typeof LEAD_CHANNELS)[number];

/** Valor vacío de un `<select>` o query param → `undefined` (sin filtro). */
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

/** Filtro de responsable: «mis leads», «sin asignar» o un miembro concreto. */
export const assigneeFilterSchema = z.union([z.literal("me"), z.literal("unassigned"), z.uuid()]);

/**
 * Filtros del panel (F7), leídos de los query params. Un valor inválido se
 * descarta en lugar de romper la página: el panel sigue mostrando resultados.
 */
export const leadFiltersSchema = z.object({
  status: z.preprocess(emptyToUndefined, z.enum(LEAD_STATUSES).optional()).catch(undefined),
  service: z.preprocess(emptyToUndefined, z.enum(SERVICES).optional()).catch(undefined),
  channel: z.preprocess(emptyToUndefined, z.enum(LEAD_CHANNELS).optional()).catch(undefined),
  assignee: z.preprocess(emptyToUndefined, assigneeFilterSchema.optional()).catch(undefined),
  q: z
    .preprocess(emptyToUndefined, z.string().trim().max(100).optional())
    .catch(undefined),
});

export type LeadFilters = z.infer<typeof leadFiltersSchema>;

/** Toma el primer valor de un query param (`?a=1&a=2` → `"1"`). */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export const leadIdSchema = z.uuid({ error: "El lead indicado no es válido." });

/** Cambio de estado y responsable desde el detalle del lead (F8). */
export const leadPipelineSchema = z.object({
  leadId: leadIdSchema,
  status: z.enum(LEAD_STATUSES, { error: "Elige un estado válido." }),
  assignedToId: z.preprocess(
    emptyToUndefined,
    z.uuid({ error: "Elige un responsable válido." }).optional(),
  ),
});

/** Nota de seguimiento (F8). */
export const leadNoteSchema = z.object({
  leadId: leadIdSchema,
  body: z
    .string({ error: "Escribe la nota." })
    .trim()
    .min(1, { error: "Escribe la nota." })
    .max(2000, { error: "La nota no puede superar 2000 caracteres." }),
});

/** Inicio de sesión del equipo (F6). */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: "Escribe un correo válido." })),
  password: z.string().min(1, { error: "Escribe tu contraseña." }).max(200),
});
