import Link from "next/link";

import { LeadForm } from "@/components/leads/lead-form";
import { SITE } from "@/lib/site";

const SERVICES = [
  {
    title: "Redes sociales",
    description: "Estrategia, contenido y gestión diaria de Facebook, Instagram y TikTok.",
  },
  {
    title: "Publicidad pagada",
    description: "Campañas en Meta y Google Ads medidas con objetivos claros de venta.",
  },
  {
    title: "Sitios web",
    description: "Sitios y landing pages rápidos, pensados para convertir visitas en clientes.",
  },
] as const;

/**
 * Página pública de captación. Es estática; solo el formulario es un Client
 * Component.
 */
export default function HomePage() {
  return (
    <>
      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-4 pt-16 pb-10 sm:px-6 sm:pt-24">
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">{SITE.name}</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Marketing digital que trae clientes a tu pyme
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Agencia en {SITE.city}. Te ayudamos a crecer con redes sociales, publicidad pagada y
            sitios web medidos por resultados.
          </p>
          <a
            href="#cotizar"
            className="mt-8 inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Solicita tu cotización
          </a>
        </section>

        <section aria-labelledby="servicios" className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
          <h2 id="servicios" className="text-xl font-semibold text-slate-900">
            Servicios
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {SERVICES.map((service) => (
              <li key={service.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-slate-900">{service.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{service.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="cotizar"
          aria-labelledby="cotizar-titulo"
          className="mx-auto w-full max-w-5xl scroll-mt-8 px-4 py-10 sm:px-6 sm:pb-20"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 id="cotizar-titulo" className="text-xl font-semibold text-slate-900 sm:text-2xl">
              Solicita tu cotización
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">
              Déjanos tus datos y un ejecutivo te contactará en menos de 24 horas hábiles.
            </p>
            <LeadForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:justify-between sm:px-6">
          <p>
            © {SITE.legalName}
          </p>
          <Link href="/privacidad" className="hover:text-slate-700">
            Aviso de privacidad
          </Link>
        </div>
      </footer>
    </>
  );
}
