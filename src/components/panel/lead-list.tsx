import Link from "next/link";

import { CHANNEL_LABELS, formatDateTime, SERVICE_LABELS } from "@/lib/lead-labels";
import { type LeadListItem } from "@/services/lead-service";

import { StatusBadge } from "./status-badge";

function originLabel(lead: LeadListItem): string {
  const campaign = [lead.utmSource, lead.utmCampaign].filter(Boolean).join(" · ");
  return campaign ? `${CHANNEL_LABELS[lead.channel]} (${campaign})` : CHANNEL_LABELS[lead.channel];
}

/** Lista de leads (F7): tarjetas en móvil, tabla desde `md`. */
export function LeadList({ leads }: { leads: LeadListItem[] }) {
  if (leads.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
        No hay leads que coincidan con los filtros.
      </p>
    );
  }

  return (
    <>
      {/* Móvil */}
      <ul className="space-y-3 md:hidden">
        {leads.map((lead) => (
          <li key={lead.id}>
            <Link
              href={`/panel/leads/${lead.id}`}
              className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{lead.name}</p>
                  <p className="truncate text-sm text-slate-500">{lead.company ?? lead.email}</p>
                </div>
                <StatusBadge status={lead.status} />
              </div>
              <p className="mt-2 text-sm text-slate-600">{SERVICE_LABELS[lead.service]}</p>
              <p className="mt-1 text-xs text-slate-500">
                {formatDateTime(lead.createdAt)} · {lead.assignedTo?.fullName ?? "Sin asignar"}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {/* Escritorio */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Lead</th>
              <th scope="col" className="px-4 py-3 font-medium">Servicio</th>
              <th scope="col" className="px-4 py-3 font-medium">Origen</th>
              <th scope="col" className="px-4 py-3 font-medium">Estado</th>
              <th scope="col" className="px-4 py-3 font-medium">Responsable</th>
              <th scope="col" className="px-4 py-3 font-medium">Recibido</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/panel/leads/${lead.id}`} className="font-medium text-indigo-700 hover:underline">
                    {lead.name}
                  </Link>
                  <p className="text-xs text-slate-500">{lead.company ?? lead.email}</p>
                  {lead.submissionCount > 1 ? (
                    <p className="text-xs text-amber-700">Envió el formulario {lead.submissionCount} veces</p>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-slate-700">{SERVICE_LABELS[lead.service]}</td>
                <td className="px-4 py-3 text-slate-700">{originLabel(lead)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="px-4 py-3 text-slate-700">{lead.assignedTo?.fullName ?? "Sin asignar"}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-500">{formatDateTime(lead.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
