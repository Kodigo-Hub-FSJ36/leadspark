"use client";

import { updateLeadPipelineAction } from "@/actions/panel-actions";
import { FieldError } from "@/components/ui/field-error";
import { FormMessage } from "@/components/ui/form-message";
import { inputClass, labelClass, primaryButtonClass } from "@/components/ui/styles";
import { useFormAction } from "@/hooks/use-form-action";
import { STATUS_LABELS } from "@/lib/lead-labels";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/validations/panel";

type LeadPipelineFormProps = {
  leadId: string;
  status: LeadStatus;
  assignedToId: string | null;
  members: { id: string; fullName: string }[];
  currentMemberId: string;
};

/** Estado y responsable del lead (F8). */
export function LeadPipelineForm({ leadId, status, assignedToId, members, currentMemberId }: LeadPipelineFormProps) {
  const { state, formAction, isPending, handleSubmit } = useFormAction(updateLeadPipelineAction);

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
      <input type="hidden" name="leadId" value={leadId} />

      <div>
        <label htmlFor="status" className={labelClass}>
          Estado
        </label>
        <select id="status" name="status" defaultValue={status} className={inputClass}>
          {LEAD_STATUSES.map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[option]}
            </option>
          ))}
        </select>
        <FieldError id="status-error" messages={state.fieldErrors?.["status"]} />
      </div>

      <div>
        <label htmlFor="assignedToId" className={labelClass}>
          Responsable
        </label>
        <select id="assignedToId" name="assignedToId" defaultValue={assignedToId ?? ""} className={inputClass}>
          <option value="">Sin asignar</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.fullName}
              {member.id === currentMemberId ? " (yo)" : ""}
            </option>
          ))}
        </select>
        <FieldError id="assignedToId-error" messages={state.fieldErrors?.["assignedToId"]} />
      </div>

      <div aria-live="polite">
        {state.success ? <FormMessage tone="success">Cambios guardados.</FormMessage> : null}
        {!state.success && state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}
      </div>

      <button type="submit" disabled={isPending} className={`${primaryButtonClass} w-full`}>
        {isPending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
