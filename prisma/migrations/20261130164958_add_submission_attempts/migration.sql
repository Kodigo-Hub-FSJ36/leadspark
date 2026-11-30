-- CreateTable
CREATE TABLE "submission_attempts" (
    "id" UUID NOT NULL,
    "ip_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "submission_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "submission_attempts_ip_hash_created_at_idx" ON "submission_attempts"("ip_hash", "created_at");

-- CreateIndex
CREATE INDEX "submission_attempts_created_at_idx" ON "submission_attempts"("created_at");

-- Seguridad: RLS activo y sin políticas; solo la app (rol propietario) accede.
ALTER TABLE "submission_attempts" ENABLE ROW LEVEL SECURITY;
