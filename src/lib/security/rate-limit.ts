import "server-only";

import { createHmac } from "node:crypto";

import { getPrisma } from "@/lib/prisma";

/** Máximo de envíos permitidos por origen dentro de la ventana. */
export const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000;
/** Los intentos más antiguos que esto se purgan: no se guardan más de lo necesario. */
const RETENTION_MS = 24 * 60 * 60 * 1000;

/**
 * HMAC-SHA256 de la IP con un secreto del servidor. Permite contar intentos de
 * un mismo origen sin almacenar la IP, y el hash no se puede revertir sin el
 * secreto.
 */
function hashIp(ip: string): string {
  const secret = process.env["IP_HASH_SECRET"];
  if (!secret) {
    throw new Error("IP_HASH_SECRET no está definida. Revisa tu archivo .env.");
  }
  return createHmac("sha256", secret).update(ip).digest("hex");
}

/**
 * Registra un intento de envío y devuelve si está permitido (F3).
 *
 * Se guarda en PostgreSQL y no en memoria: en serverless cada invocación puede
 * correr en una instancia distinta, así que un contador en memoria no limitaría
 * nada.
 */
export async function registerSubmissionAttempt(ip: string): Promise<{ allowed: boolean }> {
  const prisma = getPrisma();
  const ipHash = hashIp(ip);
  const now = Date.now();

  const [recentAttempts] = await prisma.$transaction([
    prisma.submissionAttempt.count({
      where: { ipHash, createdAt: { gte: new Date(now - WINDOW_MS) } },
    }),
    prisma.submissionAttempt.create({ data: { ipHash } }),
    prisma.submissionAttempt.deleteMany({
      where: { createdAt: { lt: new Date(now - RETENTION_MS) } },
    }),
  ]);

  return { allowed: recentAttempts < MAX_ATTEMPTS };
}
