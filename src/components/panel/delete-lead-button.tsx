"use client";

import { useActionState, useState } from "react";

import { deleteLeadAction } from "@/actions/panel-actions";
import { FormMessage } from "@/components/ui/form-message";
import { secondaryButtonClass } from "@/components/ui/styles";
import { INITIAL_ACTION_RESULT } from "@/lib/action-result";

/**
 * Eliminación definitiva de un lead a petición del titular (F11), con
 * confirmación en dos pasos. Si tiene éxito, la acción redirige al panel.
 */
export function DeleteLeadButton({ leadId, leadName }: { leadId: string; leadName: string }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [state, formAction, isPending] = useActionState(deleteLeadAction, INITIAL_ACTION_RESULT);

  if (!isConfirming) {
    return (
      <button
        type="button"
        onClick={() => setIsConfirming(true)}
        className="text-sm font-medium text-red-700 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600"
      >
        Eliminar datos del lead…
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
      <input type="hidden" name="leadId" value={leadId} />
      <p className="text-sm text-red-900">
        Se eliminarán definitivamente los datos de <strong>{leadName}</strong> y todas sus notas. Esta
        acción no se puede deshacer.
      </p>
      {!state.success && state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60"
        >
          {isPending ? "Eliminando…" : "Sí, eliminar definitivamente"}
        </button>
        <button type="button" onClick={() => setIsConfirming(false)} className={secondaryButtonClass}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
