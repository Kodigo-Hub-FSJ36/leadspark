import { connection, type NextRequest } from "next/server";

import { getCurrentMember } from "@/lib/auth/session";
import { CHANNEL_LABELS, SERVICE_LABELS, STATUS_LABELS } from "@/lib/lead-labels";
import { leadFiltersSchema } from "@/lib/validations/panel";
import { getLeadsForExport } from "@/services/lead-service";

/**
 * Celda CSV segura. Entre comillas y con las comillas escapadas; además, un
 * valor que empieza por = + - @ (o tabulador / retorno) se prefija con `'` para
 * que Excel no lo ejecute como fórmula (inyección CSV). El formulario es
 * público, así que estos textos no son de confianza.
 */
function csvCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/u.test(text)) text = `'${text}`;
  return `"${text.replace(/"/gu, '""')}"`;
}

const HEADERS = [
  "Nombre",
  "Empresa",
  "Correo",
  "Teléfono",
  "Servicio",
  "Estado",
  "Responsable",
  "Canal",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "Envíos",
  "Recibido (UTC)",
  "Primer contacto (UTC)",
];

/** GET /panel/export?status=…: descarga en CSV la vista filtrada del panel (F10). */
export async function GET(request: NextRequest): Promise<Response> {
  // Siempre en tiempo de petición: depende de la sesión y de datos sin caché.
  await connection();

  // Sin sesión se responde 401 (no una redirección): es una descarga, no una página.
  const member = await getCurrentMember();
  if (!member) {
    return new Response("No autorizado", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const params = request.nextUrl.searchParams;
  const filters = leadFiltersSchema.parse({
    status: params.get("status") ?? undefined,
    service: params.get("service") ?? undefined,
    channel: params.get("channel") ?? undefined,
    assignee: params.get("assignee") ?? undefined,
    q: params.get("q") ?? undefined,
  });

  try {
    const leads = await getLeadsForExport(filters, member.id);
    const rows = leads.map((lead) =>
      [
        lead.name,
        lead.company,
        lead.email,
        lead.phone,
        SERVICE_LABELS[lead.service],
        STATUS_LABELS[lead.status],
        lead.assignedTo?.fullName ?? "Sin asignar",
        CHANNEL_LABELS[lead.channel],
        lead.utmSource,
        lead.utmMedium,
        lead.utmCampaign,
        lead.submissionCount,
        lead.createdAt.toISOString(),
        lead.firstContactedAt?.toISOString(),
      ]
        .map(csvCell)
        .join(","),
    );

    // BOM + CRLF para que Excel abra bien las tildes y los saltos de línea.
    const csv = `﻿${[HEADERS.map(csvCell).join(","), ...rows].join("\r\n")}\r\n`;
    const date = new Date().toISOString().slice(0, 10);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="leads-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    console.error("[GET /panel/export]", error instanceof Error ? error.name : typeof error);
    return new Response("No se pudo generar la exportación.", { status: 500 });
  }
}
