/**
 * URL y clave pública de Supabase. Ambas son públicas por diseño: la clave
 * publishable (o anon) solo permite lo que autorizan las políticas RLS, y las
 * tablas de la app no tienen ninguna política para los roles públicos.
 *
 * Se leen con acceso por punto para que Next las incruste en el bundle del cliente.
 */
export function getSupabaseConfig(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Revisa tu archivo .env.",
    );
  }
  return { url, key };
}
