"use server";

import { headers } from "next/headers";

import { type ActionResult } from "@/lib/action-result";
import { getPrisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/security/client-ip";
import { registerSubmissionAttempt } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { PRIVACY_POLICY_VERSION } from "@/lib/site";
import { toFieldErrors } from "@/lib/validations/errors";
import { HONEYPOT_FIELD, leadFormSchema, TURNSTILE_FIELD, UTM_FIELDS } from "@/lib/validations/lead";

/** `FormData.get` devuelve `null` si falta el campo; Zod espera `undefined`. */
function getField(formData: FormData, name: string): FormDataEntryValue | undefined {
  return formData.get(name) ?? undefined;
}

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Registra el error sin datos personales: solo su tipo y código, si existe. */
function logError(context: string, error: unknown): void {
  const name = error instanceof Error ? error.name : typeof error;
  const code =
    typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
      ? error.code
      : undefined;
  console.error(`[${context}]`, name, code ?? "");
}

const SUCCESS: ActionResult = { success: true };

/**
 * Recibe una solicitud del formulario público (F1–F5).
 *
 * Los controles van de más barato a más caro: honeypot → límite de envíos →
 * validación Zod → CAPTCHA → guardado. Si la persona ya existe (mismo correo),
 * se actualiza su lead en vez de crear un duplicado.
 */
export async function submitLead(formData: FormData): Promise<ActionResult> {
  // F3 · Honeypot: un bot rellena el campo oculto. Se responde «éxito» para no
  // darle pistas, pero no se guarda nada.
  if (getText(formData, HONEYPOT_FIELD) !== "") return SUCCESS;

  try {
    const ip = getClientIp(await headers());

    // F3 · Límite de envíos por origen.
    const { allowed } = await registerSubmissionAttempt(ip);
    if (!allowed) {
      return {
        success: false,
        error: "Has enviado demasiadas solicitudes seguidas. Espera unos minutos e inténtalo de nuevo.",
      };
    }

    // F1, F2, F4 · Validación en el servidor, aunque el navegador ya valide.
    const parsed = leadFormSchema.safeParse({
      name: getField(formData, "name"),
      company: getField(formData, "company"),
      email: getField(formData, "email"),
      phone: getField(formData, "phone"),
      service: getField(formData, "service"),
      message: getField(formData, "message"),
      consent: getField(formData, "consent"),
      ...Object.fromEntries(UTM_FIELDS.map((field) => [field, getField(formData, field)])),
    });
    if (!parsed.success) {
      return {
        success: false,
        error: "Revisa los campos marcados.",
        fieldErrors: toFieldErrors(parsed.error),
      };
    }

    // F3 · CAPTCHA verificado en el servidor.
    const isHuman = await verifyTurnstileToken(getText(formData, TURNSTILE_FIELD), ip);
    if (!isHuman) {
      return {
        success: false,
        error: "No pudimos verificar que eres una persona. Completa la verificación e inténtalo de nuevo.",
      };
    }

    const { name, company, email, phone, service, message, utm_source, utm_medium, utm_campaign } =
      parsed.data;
    const now = new Date();

    // F5 · Un lead por correo. En un reenvío se actualizan los datos de
    // contacto y el consentimiento; el origen (primer contacto) y el estado se
    // conservan.
    await getPrisma().lead.upsert({
      where: { email },
      create: {
        name,
        company: company ?? null,
        email,
        phone,
        service,
        message: message ?? null,
        channel: "WEB_FORM",
        utmSource: utm_source ?? null,
        utmMedium: utm_medium ?? null,
        utmCampaign: utm_campaign ?? null,
        consentAt: now,
        privacyPolicyVersion: PRIVACY_POLICY_VERSION,
        lastSubmittedAt: now,
      },
      update: {
        name,
        phone,
        service,
        ...(company ? { company } : {}),
        ...(message ? { message } : {}),
        consentAt: now,
        privacyPolicyVersion: PRIVACY_POLICY_VERSION,
        submissionCount: { increment: 1 },
        lastSubmittedAt: now,
      },
    });

    return SUCCESS;
  } catch (error: unknown) {
    logError("submitLead", error);
    return {
      success: false,
      error: "No pudimos enviar tu solicitud por un problema técnico. Inténtalo de nuevo en unos minutos.",
    };
  }
}

/** Adaptador para `useActionState`: conserva la firma directa de `submitLead`. */
export async function submitLeadAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  return submitLead(formData);
}
