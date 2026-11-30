import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Acceso del equipo",
  robots: { index: false, follow: false },
};

/** Acceso al panel. Solo usuarios invitados: el registro público está desactivado. */
export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
          LeadSpark
        </Link>
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Acceso del equipo</h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Panel privado de gestión de leads. Solo personal autorizado.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
