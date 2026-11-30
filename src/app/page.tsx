/**
 * Página pública provisional. El formulario de captación llega con las
 * funcionalidades F1–F5 de docs/alcance-mvp.md.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">LeadSpark</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Marketing digital para pymes en El Salvador
      </h1>
      <p className="mt-4 text-base text-slate-600 sm:text-lg">
        Redes sociales, publicidad pagada y sitios web. Muy pronto podrás solicitar tu cotización aquí.
      </p>
    </main>
  );
}
