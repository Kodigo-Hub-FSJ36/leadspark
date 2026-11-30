"use client";

import { useActionState } from "react";

import { addLeadNoteAction } from "@/actions/panel-actions";
import { FieldError } from "@/components/ui/field-error";
import { FormMessage } from "@/components/ui/form-message";
import { inputClass, primaryButtonClass } from "@/components/ui/styles";
import { INITIAL_ACTION_RESULT } from "@/lib/action-result";

/**
 * Nueva nota de seguimiento (F8). Usa `action` directamente: React vacía el
 * formulario al terminar, que es lo deseado tras guardar una nota.
 */
export function LeadNoteForm({ leadId }: { leadId: string }) {
  const [state, formAction, isPending] = useActionState(addLeadNoteAction, INITIAL_ACTION_RESULT);
  const hasError = Boolean(state.fieldErrors?.["body"]);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="leadId" value={leadId} />
      <label htmlFor="body" className="sr-only">
        Nueva nota
      </label>
      <textarea
        id="body"
        name="body"
        rows={3}
        maxLength={2000}
        placeholder="Ej.: Llamé y pidió la cotización por correo."
        aria-invalid={hasError ? true : undefined}
        aria-describedby={hasError ? "body-error" : undefined}
        className={inputClass}
      />
      <FieldError id="body-error" messages={state.fieldErrors?.["body"]} />
      {!state.success && state.error && !hasError ? <FormMessage tone="error">{state.error}</FormMessage> : null}
      <button type="submit" disabled={isPending} className={primaryButtonClass}>
        {isPending ? "Guardando…" : "Añadir nota"}
      </button>
    </form>
  );
}
