import "server-only";

import { type Prisma } from "@/generated/prisma/client";
import { requireMember } from "@/lib/auth/session";
import { getPrisma } from "@/lib/prisma";
import { type LeadChannel, type LeadFilters, type LeadStatus } from "@/lib/validations/panel";

/** Máximo de filas en la lista del panel; la exportación CSV tiene su propio límite. */
const LIST_LIMIT = 200;
export const EXPORT_LIMIT = 5000;

const listSelect = {
  id: true,
  name: true,
  company: true,
  email: true,
  phone: true,
  service: true,
  status: true,
  channel: true,
  utmSource: true,
  utmMedium: true,
  utmCampaign: true,
  submissionCount: true,
  createdAt: true,
  firstContactedAt: true,
  assignedTo: { select: { id: true, fullName: true } },
} satisfies Prisma.LeadSelect;

export type LeadListItem = Prisma.LeadGetPayload<{ select: typeof listSelect }>;

/** Traduce los filtros del panel a una consulta de Prisma. */
function buildWhere(filters: LeadFilters, memberId: string): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.service) where.service = filters.service;
  if (filters.channel) where.channel = filters.channel;

  if (filters.assignee === "me") where.assignedToId = memberId;
  else if (filters.assignee === "unassigned") where.assignedToId = null;
  else if (filters.assignee) where.assignedToId = filters.assignee;

  if (filters.q) {
    const contains = { contains: filters.q, mode: "insensitive" } as const;
    where.OR = [{ name: contains }, { company: contains }, { email: contains }, { phone: contains }];
  }
  return where;
}

/** Lista de leads del panel (F7), del más reciente al más antiguo. */
export async function getLeads(filters: LeadFilters): Promise<{ leads: LeadListItem[]; total: number }> {
  const member = await requireMember();
  const where = buildWhere(filters, member.id);
  const prisma = getPrisma();

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({ where, select: listSelect, orderBy: { createdAt: "desc" }, take: LIST_LIMIT }),
    prisma.lead.count({ where }),
  ]);
  return { leads, total };
}

/**
 * Leads para exportar a CSV (F10). Recibe el id del miembro ya verificado por
 * el Route Handler, que responde 401 si no hay sesión en vez de redirigir.
 */
export async function getLeadsForExport(filters: LeadFilters, memberId: string): Promise<LeadListItem[]> {
  return getPrisma().lead.findMany({
    where: buildWhere(filters, memberId),
    select: listSelect,
    orderBy: { createdAt: "desc" },
    take: EXPORT_LIMIT,
  });
}

/** Detalle de un lead con sus notas, o `null` si no existe. */
export async function getLeadDetail(id: string) {
  await requireMember();
  return getPrisma().lead.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, fullName: true } },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { fullName: true } } },
      },
    },
  });
}

export type LeadDetail = NonNullable<Awaited<ReturnType<typeof getLeadDetail>>>;

/** Miembros del equipo, para asignar responsables y filtrar. */
export async function getTeamMembers() {
  await requireMember();
  return getPrisma().teamMember.findMany({
    select: { id: true, fullName: true, email: true },
    orderBy: { fullName: "asc" },
  });
}

export type LeadMetrics = {
  total: number;
  newLast7Days: number;
  unassigned: number;
  byStatus: Record<LeadStatus, number>;
  byChannel: Record<LeadChannel, number>;
  /** Promedio de horas entre la llegada y el primer contacto; `null` sin datos. */
  avgResponseHours: number | null;
  contactedCount: number;
};

/** Indicadores del panel (F9). */
export async function getLeadMetrics(): Promise<LeadMetrics> {
  await requireMember();
  const prisma = getPrisma();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [total, newLast7Days, unassigned, statusGroups, channelGroups, contacted] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.lead.count({ where: { assignedToId: null, status: { notIn: ["WON", "LOST"] } } }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.lead.groupBy({ by: ["channel"], _count: { _all: true } }),
    prisma.lead.findMany({
      where: { firstContactedAt: { not: null } },
      select: { createdAt: true, firstContactedAt: true },
    }),
  ]);

  // Objetos completos y tipados: un estado o canal sin leads cuenta 0.
  const byStatus: Record<LeadStatus, number> = { NEW: 0, CONTACTED: 0, QUALIFIED: 0, WON: 0, LOST: 0 };
  for (const group of statusGroups) byStatus[group.status] = group._count._all;

  const byChannel: Record<LeadChannel, number> = {
    WEB_FORM: 0,
    FACEBOOK_ADS: 0,
    WHATSAPP: 0,
    EVENT: 0,
    OTHER: 0,
  };
  for (const group of channelGroups) byChannel[group.channel] = group._count._all;

  let totalHours = 0;
  for (const lead of contacted) {
    if (lead.firstContactedAt) {
      totalHours += (lead.firstContactedAt.getTime() - lead.createdAt.getTime()) / 3_600_000;
    }
  }

  return {
    total,
    newLast7Days,
    unassigned,
    byStatus,
    byChannel,
    avgResponseHours: contacted.length > 0 ? totalHours / contacted.length : null,
    contactedCount: contacted.length,
  };
}
