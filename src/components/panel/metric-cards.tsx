import { formatHours, STATUS_LABELS } from "@/lib/lead-labels";
import { LEAD_STATUSES } from "@/lib/validations/panel";
import { type LeadMetrics } from "@/services/lead-service";

/** Meta del caso de estudio: primer contacto en menos de 24 horas. */
const RESPONSE_TARGET_HOURS = 24;

function MetricCard({ label, value, hint, tone = "default" }: {
  label: string;
  value: string;
  hint?: string | undefined;
  tone?: "default" | "good" | "bad";
}) {
  const valueColor = tone === "good" ? "text-emerald-700" : tone === "bad" ? "text-red-700" : "text-slate-900";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold tabular-nums ${valueColor}`}>{value}</dd>
      {hint ? <dd className="mt-1 text-xs text-slate-500">{hint}</dd> : null}
    </div>
  );
}

/** Indicadores del panel (F9). */
export function MetricCards({ metrics }: { metrics: LeadMetrics }) {
  const response = metrics.avgResponseHours;

  return (
    <section aria-labelledby="indicadores" className="space-y-3">
      <h2 id="indicadores" className="sr-only">
        Indicadores
      </h2>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Leads totales" value={String(metrics.total)} hint={`${metrics.newLast7Days} en los últimos 7 días`} />
        <MetricCard
          label="Sin responsable"
          value={String(metrics.unassigned)}
          hint="Abiertos y sin asignar (meta: 0)"
          tone={metrics.unassigned === 0 ? "good" : "bad"}
        />
        <MetricCard
          label="Tiempo al primer contacto"
          value={response === null ? "—" : formatHours(response)}
          hint={
            response === null
              ? "Aún no hay leads contactados"
              : `Promedio de ${metrics.contactedCount} leads (meta: < ${RESPONSE_TARGET_HOURS} h)`
          }
          tone={response === null ? "default" : response < RESPONSE_TARGET_HOURS ? "good" : "bad"}
        />
        <MetricCard
          label="Ganados"
          value={String(metrics.byStatus.WON)}
          hint={metrics.total > 0 ? `${Math.round((metrics.byStatus.WON / metrics.total) * 100)} % de conversión` : undefined}
        />
      </dl>

      <ul className="flex flex-wrap gap-2 text-xs text-slate-600" aria-label="Leads por estado">
        {LEAD_STATUSES.map((status) => (
          <li key={status} className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">
            {STATUS_LABELS[status]}: <span className="font-semibold text-slate-900">{metrics.byStatus[status]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
