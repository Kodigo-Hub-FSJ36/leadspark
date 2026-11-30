import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { getSupabaseConfig } from "./config";

/**
 * Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 * Solo se usa para la autenticación; los datos se leen con Prisma.
 */
export async function createSupabaseServerClient() {
  // La sesión se verifica siempre en tiempo de petición: `connection()` la deja
  // fuera del prerender del build y del App Shell de los prefetch (allí no se
  // permite `Date.now()`, que Supabase usa para comprobar la expiración del JWT).
  await connection();
  const cookieStore = await cookies();
  const { url, key } = getSupabaseConfig();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Desde un Server Component no se pueden escribir cookies. No pasa nada:
          // `proxy.ts` ya renueva la sesión en cada petición al panel.
        }
      },
    },
  });
}
