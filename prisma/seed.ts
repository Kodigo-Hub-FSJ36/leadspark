import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { type Service } from "../src/lib/validations/lead";
import { type LeadStatus } from "../src/lib/validations/panel";

/**
 * Leads de demostración para probar el panel. Todos usan correos
 * `@example.com` (dominio reservado) y se insertan con upsert por correo:
 * se puede ejecutar varias veces y nunca borra leads reales.
 */
type DemoLead = {
  name: string;
  company?: string;
  email: string;
  phone: string;
  service: Service;
  message?: string;
  status: LeadStatus;
  utm?: { source: string; medium: string; campaign: string };
  /** Hace cuántas horas llegó el lead. */
  hoursAgo: number;
  /** Horas desde la llegada hasta el primer contacto (si ya se contactó). */
  respondedAfterHours?: number;
};

const FB_PROMO = { source: "facebook", medium: "cpc", campaign: "promo_diciembre" };
const GOOGLE_WEB = { source: "google", medium: "cpc", campaign: "sitios_web" };
const IG_ORGANIC = { source: "instagram", medium: "social", campaign: "bio_link" };

const demoLeads: readonly DemoLead[] = [
  { name: "María José Alvarado", company: "Panadería La Espiga", email: "maria.alvarado@example.com", phone: "7012-3456", service: "SOCIAL_MEDIA", message: "Queremos vender más por Instagram.", status: "NEW", utm: FB_PROMO, hoursAgo: 3 },
  { name: "Carlos Henríquez", company: "Ferretería El Tornillo", email: "carlos.henriquez@example.com", phone: "7123-4567", service: "PAID_ADS", status: "NEW", utm: GOOGLE_WEB, hoursAgo: 20 },
  { name: "Lucía Martínez", company: "Clínica Dental Sonríe", email: "lucia.martinez@example.com", phone: "+503 7234-5678", service: "WEBSITE", message: "Necesitamos un sitio con citas en línea.", status: "CONTACTED", utm: GOOGLE_WEB, hoursAgo: 50, respondedAfterHours: 6 },
  { name: "José Ernesto Flores", company: "Taller Flores", email: "jose.flores@example.com", phone: "7345-6789", service: "SOCIAL_MEDIA", status: "CONTACTED", hoursAgo: 75, respondedAfterHours: 30 },
  { name: "Andrea Castillo", company: "Boutique Andrea", email: "andrea.castillo@example.com", phone: "7456-7890", service: "PAID_ADS", message: "Tenemos temporada navideña.", status: "QUALIFIED", utm: FB_PROMO, hoursAgo: 120, respondedAfterHours: 4 },
  { name: "Roberto Guzmán", company: "Café Volcán", email: "roberto.guzman@example.com", phone: "7567-8901", service: "WEBSITE", status: "QUALIFIED", utm: IG_ORGANIC, hoursAgo: 160, respondedAfterHours: 12 },
  { name: "Sofía Rivera", company: "Gimnasio FitSV", email: "sofia.rivera@example.com", phone: "7678-9012", service: "SOCIAL_MEDIA", status: "WON", utm: FB_PROMO, hoursAgo: 240, respondedAfterHours: 2 },
  { name: "Diego Mejía", company: "Inmobiliaria Mejía", email: "diego.mejia@example.com", phone: "7789-0123", service: "PAID_ADS", status: "WON", utm: GOOGLE_WEB, hoursAgo: 320, respondedAfterHours: 18 },
  { name: "Gabriela Portillo", email: "gabriela.portillo@example.com", phone: "7890-1234", service: "OTHER", message: "Solo quería conocer precios.", status: "LOST", hoursAgo: 400, respondedAfterHours: 48 },
  { name: "Fernando Aguilar", company: "Restaurante El Comal", email: "fernando.aguilar@example.com", phone: "7901-2345", service: "WEBSITE", status: "LOST", utm: IG_ORGANIC, hoursAgo: 500, respondedAfterHours: 72 },
  { name: "Valeria Hernández", company: "Floristería Valeria", email: "valeria.hernandez@example.com", phone: "7011-2233", service: "SOCIAL_MEDIA", status: "NEW", hoursAgo: 30 },
  { name: "Óscar Ramírez", company: "Academia de Inglés Speak", email: "oscar.ramirez@example.com", phone: "7022-3344", service: "PAID_ADS", status: "CONTACTED", utm: FB_PROMO, hoursAgo: 96, respondedAfterHours: 20 },
];

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

async function main(): Promise<void> {
  const connectionString = process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"];
  if (!connectionString) throw new Error("DIRECT_URL / DATABASE_URL no están definidas.");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    for (const lead of demoLeads) {
      const createdAt = hoursAgo(lead.hoursAgo);
      const data = {
        name: lead.name,
        company: lead.company ?? null,
        phone: lead.phone,
        service: lead.service,
        message: lead.message ?? null,
        status: lead.status,
        utmSource: lead.utm?.source ?? null,
        utmMedium: lead.utm?.medium ?? null,
        utmCampaign: lead.utm?.campaign ?? null,
        consentAt: createdAt,
        privacyPolicyVersion: "2026-11-30",
        createdAt,
        lastSubmittedAt: createdAt,
        firstContactedAt:
          lead.respondedAfterHours === undefined
            ? null
            : new Date(createdAt.getTime() + lead.respondedAfterHours * 60 * 60 * 1000),
      };
      await prisma.lead.upsert({ where: { email: lead.email }, create: { email: lead.email, ...data }, update: data });
    }
    console.log(`✔ Seed completado: ${demoLeads.length} leads de demostración (@example.com).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("✖ Error ejecutando el seed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
