-- CreateEnum
CREATE TYPE "lead_status" AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST');

-- CreateEnum
CREATE TYPE "service_interest" AS ENUM ('SOCIAL_MEDIA', 'PAID_ADS', 'WEBSITE', 'OTHER');

-- CreateEnum
CREATE TYPE "lead_channel" AS ENUM ('WEB_FORM', 'FACEBOOK_ADS', 'WHATSAPP', 'EVENT', 'OTHER');

-- CreateTable
CREATE TABLE "leads" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "company" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "service" "service_interest" NOT NULL,
    "message" TEXT,
    "status" "lead_status" NOT NULL DEFAULT 'NEW',
    "channel" "lead_channel" NOT NULL DEFAULT 'WEB_FORM',
    "utm_source" TEXT,
    "utm_medium" TEXT,
    "utm_campaign" TEXT,
    "consent_at" TIMESTAMP(3) NOT NULL,
    "privacy_policy_version" TEXT NOT NULL,
    "submission_count" INTEGER NOT NULL DEFAULT 1,
    "last_submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "first_contacted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "leads_email_key" ON "leads"("email");

-- CreateIndex
CREATE INDEX "leads_status_idx" ON "leads"("status");

-- CreateIndex
CREATE INDEX "leads_created_at_idx" ON "leads"("created_at");

-- Seguridad: Row Level Security (RLS)
-- Supabase expone el esquema `public` por su API (PostgREST) a los roles `anon`
-- y `authenticated`. Con RLS activo y sin políticas, esos roles no pueden leer
-- ni escribir nada. La app accede por Prisma con el rol propietario de las
-- tablas, que no está sujeto a RLS, así que su funcionamiento no cambia.
ALTER TABLE "leads" ENABLE ROW LEVEL SECURITY;

-- La tabla de control de Prisma no existe en la base temporal (shadow) que usa
-- `prisma migrate dev`, por eso se protege solo si está presente.
DO $$
BEGIN
  IF to_regclass('public._prisma_migrations') IS NOT NULL THEN
    ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
  END IF;
END
$$;
