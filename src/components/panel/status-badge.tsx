import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/lead-labels";
import { type LeadStatus } from "@/lib/validations/panel";

export function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_BADGE_CLASSES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
