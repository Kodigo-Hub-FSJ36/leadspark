"use server";

import { redirect } from "next/navigation";

import { type ActionResult } from "@/lib/action-result";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toFieldErrors } from "@/lib/validations/errors";
import { loginSchema } from "@/lib/validations/panel";

/** Inicio de sesión del equipo con Supabase Auth (F6). */
export async function login(formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email") ?? undefined,
    password: formData.get("password") ?? undefined,
  });
  if (!parsed.success) {
    return { success: false, error: "Revisa los campos marcados.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) {
      // Mensaje genérico: no revela si el correo existe.
      return { success: false, error: "Correo o contraseña incorrectos." };
    }
  } catch (error: unknown) {
    console.error("[login]", error instanceof Error ? error.name : typeof error);
    return { success: false, error: "No pudimos iniciar sesión. Inténtalo de nuevo en unos minutos." };
  }

  redirect("/panel");
}

export async function loginAction(_prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  return login(formData);
}

/** Cierra la sesión y vuelve al login. */
export async function logout(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
