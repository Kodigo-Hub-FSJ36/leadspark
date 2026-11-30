import Link from "next/link";
import { Suspense } from "react";

import { LeadFiltersForm } from "@/components/panel/lead-filters";
import { LeadList } from "@/components/panel/lead-list";
import { MetricCards } from "@/components/panel/metric-cards";
import { FormMessage } from "@/components/ui/form-message";
import { secondaryButtonClass } from "@/components/ui/styles";
import { firstParam, type LeadFilters, leadFiltersSchema } from "@/lib/validations/panel";
import { getLeadMetrics, getLeads, getTeamMembers } from "@/services/lead-service";

/** Query string con los filtros activos, para el enlace de exportación. */
function toQueryString(filters: LeadFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "string" && value !== "") params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Contenido que depende de la sesión y de los filtros: se transmite en streaming. */
async function PanelContent({ searchParams }: { searchParams: PageProps<"/panel">["searchParams"] }) {
  const params = await searchParams;
  const filters = leadFiltersSchema.parse({
    status: firstParam(params["status"]),
    service: firstParam(params["service"]),
    channel: firstParam(params["channel"]),
    assignee: firstParam(params["assignee"]),
    q: firstParam(params["q"]),
  });

  const [metrics, { leads, total }, members] = await Promise.all([
    getLeadMetrics(),
    getLeads(filters),
    getTeamMembers(),
  ]);

  return (
    <div className="space-y-6">
      {firstParam(params["eliminado"]) === "1" ? (
        <FormMessage tone="success">El lead y sus notas se eliminaron definitivamente.</FormMessage>
      ) : null}

      <MetricCards metrics={metrics} />
      <LeadFiltersForm filters={filters} members={members} />

      <section aria-labelledby="lista-leads" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="lista-leads" className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{total}</span> lead{total === 1 ? "" : "s"}
            {total > leads.length ? ` (mostrando los ${leads.length} más recientes)` : ""}
          </h2>
          {/* Descarga de archivo: enlace normal, no navegación del cliente. */}
          <a href={`/panel/export${toQueryString(filters)}`} className={secondaryButtonClass}>
            Exportar CSV
          </a>
        </div>
        <LeadList leads={leads} />
      </section>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div role="status" aria-label="Cargando leads" className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        ))}
      </div>
      <div className="h-36 animate-pulse rounded-2xl bg-slate-200/70" />
      <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
    </div>
  );
}

export default function PanelPage({ searchParams }: PageProps<"/panel">) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Leads</h1>
          <p className="text-sm text-slate-600">Solicitudes recibidas desde el formulario web.</p>
        </div>
        <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
          Ver formulario público →
        </Link>
      </div>
      <Suspense fallback={<PanelSkeleton />}>
        <PanelContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
