import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { getSupabaseConfig } from "@/lib/supabase/config";

/**
 * Proxy (antes «middleware») de las rutas del panel y del login.
 *
 * 1. Renueva la sesión de Supabase y reenvía las cookies actualizadas.
 * 2. Redirección optimista: sin sesión no se entra a /panel, y con sesión no se
 *    vuelve al login.
 *
 * No es el control de acceso definitivo: cada página, servicio y Server Action
 * del panel vuelve a verificar la sesión en el servidor (ver src/lib/auth).
 */
export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [header, value] of Object.entries(headers)) response.headers.set(header, value);
      },
    },
  });

  // Verifica el JWT de la sesión (no solo lo lee de la cookie).
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  if (!isAuthenticated && pathname.startsWith("/panel/export")) {
    // Es una descarga, no una página: 401 en lugar de redirigir al login.
    return new NextResponse("No autorizado", { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (!isAuthenticated && pathname.startsWith("/panel")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (isAuthenticated && pathname === "/login") {
    return NextResponse.redirect(new URL("/panel", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/panel/:path*", "/login"],
};
