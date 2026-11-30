"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { type ActionResult } from "@/lib/action-result";
import { getCurrentMember } from "@/lib/auth/session";
import { getPrisma } from "@/lib/prisma";
import { toFieldErrors } from "@/lib/validations/errors";
import { leadIdSchema, leadNoteSchema, leadPipelineSchema } from "@/lib/validations/panel";

const SESSION_EXPIRED: ActionResult = {
  success: false,
  error: "Tu sesión expiró. Vuelve a iniciar sesión.",
};

/** Prisma lanza P2025 si el registro no existe y P2003 si una FK no existe. */
function prismaCode(error: unknown): string | undefined {
  return typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
    ? error.code
    : undefined;
}

/** Registra el error sin datos personales. */
function failure(context: string, error: unknown): ActionResult {
  const code = prismaCode(error);
  if (code === "P2025") return { success: false, error: "El lead ya no existe." };
  if (code === "P2003") return { success: false, error: "El responsable elegido ya no existe." };

  console.error(`[${context}]`, error instanceof Error ? error.name : typeof error, code ?? "");
  return { success: false, error: "No pudimos guardar el cambio. Inténtalo de nuevo." };
}

function revalidatePanel(): void {
  revalidatePath("/panel", "layout");
}

/**
 * Cambia el estado y el responsable de un lead (F8). La primera vez que sale
 * de «Nuevo» se registra `firstContactedAt`, base del tiempo de respuesta (F9).
 */
export async function updateLeadPipeline(formData: FormData): Promise<ActionResult> {
  if (!(await getCurrentMember())) return SESSION_EXPIRED;

  const parsed = leadPipelineSchema.safeParse({
    leadId: formData.get("leadId") ?? undefined,
    status: formData.get("status") ?? undefined,
    assignedToId: formData.get("assignedToId") ?? undefined,
  });
  if (!parsed.success) {
    return { success: false, error: "Revisa los campos marcados.", fieldErrors: toFieldErrors(parsed.error) };
  }
  const { leadId, status, assignedToId } = parsed.data;

  try {
    const prisma = getPrisma();
    const lead = await prisma.lead.findUnique({ where: { id: leadId }, select: { firstContactedAt: true } });
    if (!lead) return { success: false, error: "El lead ya no existe." };

    await prisma.lead.update({
      where: { id: leadId },
      data: {
        status,
        assignedToId: assignedToId ?? null,
        ...(status !== "NEW" && !lead.firstContactedAt ? { firstContactedAt: new Date() } : {}),
      },
    });
    revalidatePanel();
    return { success: true };
  } catch (error: unknown) {
    return failure("updateLeadPipeline", error);
  }
}

/** Añade una nota de seguimiento firmada por el miembro actual (F8). */
export async function addLeadNote(formData: FormData): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;

  const parsed = leadNoteSchema.safeParse({
    leadId: formData.get("leadId") ?? undefined,
    body: formData.get("body") ?? undefined,
  });
  if (!parsed.success) {
    return { success: false, error: "Revisa los campos marcados.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    await getPrisma().leadNote.create({
      data: { leadId: parsed.data.leadId, body: parsed.data.body, authorId: member.id },
    });
    revalidatePanel();
    return { success: true };
  } catch (error: unknown) {
    return failure("addLeadNote", error);
  }
}

/**
 * Elimina un lead y sus notas a petición del titular (F11). Es irreversible;
 * la interfaz pide confirmación antes de llamar a esta acción.
 */
export async function deleteLead(leadId: unknown): Promise<ActionResult> {
  if (!(await getCurrentMember())) return SESSION_EXPIRED;

  const parsed = leadIdSchema.safeParse(leadId);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "El lead indicado no es válido." };
  }

  try {
    await getPrisma().lead.delete({ where: { id: parsed.data } });
  } catch (error: unknown) {
    return failure("deleteLead", error);
  }

  revalidatePanel();
  redirect("/panel?eliminado=1");
}

// Adaptadores para `useActionState`: conservan la firma directa de cada acción.
export async function updateLeadPipelineAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return updateLeadPipeline(formData);
}

export async function addLeadNoteAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return addLeadNote(formData);
}

export async function deleteLeadAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return deleteLead(formData.get("leadId"));
}
