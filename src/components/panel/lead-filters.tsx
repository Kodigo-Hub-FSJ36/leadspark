import Link from "next/link";

import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui/styles";
import { CHANNEL_LABELS, SERVICE_LABELS, STATUS_LABELS } from "@/lib/lead-labels";
import { SERVICES } from "@/lib/validations/lead";
import { LEAD_CHANNELS, LEAD_STATUSES, type LeadFilters } from "@/lib/validations/panel";

type LeadFiltersFormProps = {
  filters: LeadFilters;
  members: { id: string; fullName: string }[];
};

/**
 * Filtros del panel (F7) como formulario GET: no necesita JavaScript y deja la
 * vista en la URL, así que se puede compartir y la exportación CSV usa los
 * mismos parámetros.
 */
export function LeadFiltersForm({ filters, members }: LeadFiltersFormProps) {
  return (
    <form method="get" action="/panel" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="q" className={labelClass}>
            Buscar
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q ?? ""}
            placeholder="Nombre, empresa, correo…"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="status" className={labelClass}>
            Estado
          </label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className={inputClass}>
            <option value="">Todos</option>
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="assignee" className={labelClass}>
            Responsable
          </label>
          <select id="assignee" name="assignee" defaultValue={filters.assignee ?? ""} className={inputClass}>
            <option value="">Todos</option>
            <option value="me">Mis leads</option>
            <option value="unassigned">Sin asignar</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="service" className={labelClass}>
            Servicio
          </label>
          <select id="service" name="service" defaultValue={filters.service ?? ""} className={inputClass}>
            <option value="">Todos</option>
            {SERVICES.map((service) => (
              <option key={service} value={service}>
                {SERVICE_LABELS[service]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="channel" className={labelClass}>
            Canal
          </label>
          <select id="channel" name="channel" defaultValue={filters.channel ?? ""} className={inputClass}>
            <option value="">Todos</option>
            {LEAD_CHANNELS.map((channel) => (
              <option key={channel} value={channel}>
                {CHANNEL_LABELS[channel]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className={primaryButtonClass}>
          Aplicar filtros
        </button>
        <Link href="/panel" className={secondaryButtonClass}>
          Limpiar
        </Link>
      </div>
    </form>
  );
}
