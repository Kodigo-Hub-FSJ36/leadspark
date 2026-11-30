import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { logout } from "@/actions/auth-actions";
import { requireMember } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel LeadSpark" },
  robots: { index: false, follow: false },
};

/** Nombre del usuario y botón de salida. Lee la sesión, por eso va en `<Suspense>`. */
async function MemberMenu() {
  const member = await requireMember();

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm text-slate-600 sm:inline">{member.fullName}</span>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/panel" className="font-semibold text-slate-900">
            LeadSpark <span className="font-normal text-slate-500">· Panel</span>
          </Link>
          <Suspense fallback={<div className="h-8 w-28 animate-pulse rounded-lg bg-slate-100" />}>
            <MemberMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
