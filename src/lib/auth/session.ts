import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

import { getPrisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentMember = {
  id: string;
  email: string;
  fullName: string;
};

/** Claims del JWT de Supabase que usa la app; se validan, no se asumen. */
const claimsSchema = z.object({
  sub: z.uuid(),
  email: z.email(),
  user_metadata: z
    .object({ full_name: z.string().trim().min(1).optional() })
    .loose()
    .optional(),
});

/**
 * Capa de acceso a la sesión (Data Access Layer).
 *
 * Verifica el JWT con Supabase y devuelve el miembro del equipo, o `null` si no
 * hay sesión válida. Como el registro público está desactivado en Supabase Auth,
 * todo usuario autenticado es un miembro invitado del equipo; la primera vez que
 * entra se crea su ficha en `team_members`.
 *
 * `cache` evita repetir la verificación dentro de una misma petición.
 */
export const getCurrentMember = cache(async (): Promise<CurrentMember | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data) return null;

  const claims = claimsSchema.safeParse(data.claims);
  if (!claims.success) return null;

  const { sub: id, email, user_metadata } = claims.data;
  const fullName = user_metadata?.full_name ?? email.split("@")[0] ?? email;

  return getPrisma().teamMember.upsert({
    where: { id },
    create: { id, email, fullName },
    update: { email },
    select: { id: true, email: true, fullName: true },
  });
});

/** Igual que `getCurrentMember`, pero redirige al login si no hay sesión. */
export async function requireMember(): Promise<CurrentMember> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  return member;
}
