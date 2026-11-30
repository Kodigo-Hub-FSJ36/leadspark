import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DeleteLeadButton } from "@/components/panel/delete-lead-button";
import { LeadNoteForm } from "@/components/panel/lead-note-form";
import { LeadPipelineForm } from "@/components/panel/lead-pipeline-form";
import { StatusBadge } from "@/components/panel/status-badge";
import { requireMember } from "@/lib/auth/session";
import { CHANNEL_LABELS, formatDateTime, formatHours, SERVICE_LABELS } from "@/lib/lead-labels";
import { leadIdSchema } from "@/lib/validations/panel";
import { getLeadDetail, getTeamMembers } from "@/services/lead-service";

/** Enlace de WhatsApp: números de 8 dígitos se asumen de El Salvador (+503). */
function whatsappUrl(phone: string): string {
  const digits = phone.replace(/\D/gu, "");
  return `https://wa.me/${digits.length === 8 ? `503${digits}` : digits}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

const cardClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

async function LeadDetailContent({ params }: { params: PageProps<"/panel/leads/[id]">["params"] }) {
  const { id } = await params;
  const parsedId = leadIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const [member, lead, members] = await Promise.all([
    requireMember(),
    getLeadDetail(parsedId.data),
    getTeamMembers(),
  ]);
  if (!lead) notFound();

  const responseHours = lead.firstContactedAt
    ? (lead.firstContactedAt.getTime() - lead.createdAt.getTime()) / 3_600_000
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{lead.name}</h1>
          <p className="text-sm text-slate-600">{lead.company ?? "Sin empresa"}</p>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-labelledby="contacto" className={cardClass}>
            <h2 id="contacto" className="font-semibold text-slate-900">
              Contacto
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Correo">
                <a href={`mailto:${lead.email}`} className="text-indigo-700 hover:underline">
                  {lead.email}
                </a>
              </Field>
              <Field label="Teléfono">
                <a href={`tel:${lead.phone}`} className="text-indigo-700 hover:underline">
                  {lead.phone}
                </a>{" "}
                ·{" "}
                <a
                  href={whatsappUrl(lead.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 hover:underline"
                >
                  WhatsApp
                </a>
              </Field>
              <Field label="Servicio de interés">{SERVICE_LABELS[lead.service]}</Field>
              <Field label="Recibido">
                {formatDateTime(lead.createdAt)}
                {lead.submissionCount > 1 ? ` · envió el formulario ${lead.submissionCount} veces` : ""}
              </Field>
            </dl>
            {lead.message ? (
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500 uppercase">Mensaje</p>
                <p className="mt-1 text-sm whitespace-pre-line text-slate-900">{lead.message}</p>
              </div>
            ) : null}
          </section>

          <section aria-labelledby="notas" className={cardClass}>
            <h2 id="notas" className="font-semibold text-slate-900">
              Notas de seguimiento
            </h2>
            <div className="mt-4">
              <LeadNoteForm leadId={lead.id} />
            </div>
            {lead.notes.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Aún no hay notas.</p>
            ) : (
              <ol className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                {lead.notes.map((note) => (
                  <li key={note.id}>
                    <p className="text-xs text-slate-500">
                      {note.author?.fullName ?? "Miembro eliminado"} · {formatDateTime(note.createdAt)}
                    </p>
                    <p className="mt-1 text-sm whitespace-pre-line text-slate-900">{note.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="gestion" className={cardClass}>
            <h2 id="gestion" className="mb-4 font-semibold text-slate-900">
              Gestión
            </h2>
            <LeadPipelineForm
              leadId={lead.id}
              status={lead.status}
              assignedToId={lead.assignedTo?.id ?? null}
              members={members}
              currentMemberId={member.id}
            />
          </section>

          <section aria-labelledby="origen" className={cardClass}>
            <h2 id="origen" className="font-semibold text-slate-900">
              Origen y consentimiento
            </h2>
            <dl className="mt-4 space-y-3">
              <Field label="Canal">{CHANNEL_LABELS[lead.channel]}</Field>
              <Field label="Campaña">
                {[lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(" · ") || "Sin parámetros UTM"}
              </Field>
              <Field label="Primer contacto">
                {lead.firstContactedAt && responseHours !== null
                  ? `${formatDateTime(lead.firstContactedAt)} (${formatHours(responseHours)} después)`
                  : "Pendiente"}
              </Field>
              <Field label="Consentimiento">
                {formatDateTime(lead.consentAt)} · aviso v{lead.privacyPolicyVersion}
              </Field>
            </dl>
          </section>

          <section aria-labelledby="privacidad" className={cardClass}>
            <h2 id="privacidad" className="font-semibold text-slate-900">
              Derechos del titular
            </h2>
            <p className="mt-2 mb-4 text-sm text-slate-600">
              Si la persona pide que se eliminen sus datos, bórralos aquí.
            </p>
            <DeleteLeadButton leadId={lead.id} leadName={lead.name} />
          </section>
        </div>
      </div>
    </div>
  );
}

export default function LeadDetailPage({ params }: PageProps<"/panel/leads/[id]">) {
  return (
    <div className="space-y-4">
      <Link href="/panel" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
        ← Volver a los leads
      </Link>
      <Suspense
        fallback={<div role="status" aria-label="Cargando lead" className="h-96 animate-pulse rounded-2xl bg-slate-200/70" />}
      >
        <LeadDetailContent params={params} />
      </Suspense>
    </div>
  );
}
