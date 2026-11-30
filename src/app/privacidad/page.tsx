import type { Metadata } from "next";
import Link from "next/link";

import { PRIVACY_POLICY_VERSION, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
};

/** Aviso de privacidad del formulario de captación (F2). */
export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
        ← Volver al inicio
      </Link>

      <article className="mt-6 space-y-6 text-slate-700">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Aviso de privacidad</h1>
          <p className="mt-2 text-sm text-slate-500">Versión {PRIVACY_POLICY_VERSION}</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Responsable</h2>
          <p>
            {SITE.legalName}, con domicilio en {SITE.city}, es responsable de los datos personales que
            nos envías a través del formulario de cotización.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Qué datos recogemos</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Nombre, empresa (opcional), correo electrónico y teléfono.</li>
            <li>El servicio que te interesa y el mensaje que decidas escribir.</li>
            <li>
              La campaña o página por la que llegaste (parámetros de la URL), para saber qué
              anuncios funcionan.
            </li>
            <li>La fecha en que aceptaste este aviso y su versión.</li>
          </ul>
          <p>
            Para protegernos del spam usamos Cloudflare Turnstile y registramos temporalmente una
            huella cifrada de tu dirección IP. No guardamos la IP en claro y esa huella se elimina
            en 24 horas.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Para qué los usamos</h2>
          <p>
            Únicamente para responder a tu solicitud, preparar tu cotización y darle seguimiento
            comercial. No vendemos ni cedemos tus datos a terceros con fines publicitarios.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Quién puede verlos</h2>
          <p>
            Solo el equipo comercial de LeadSpark, con acceso protegido por usuario y contraseña.
            Los datos se almacenan cifrados en tránsito en proveedores de infraestructura en la nube
            que actúan como encargados del tratamiento.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Cuánto tiempo los conservamos</h2>
          <p>
            Mientras exista una relación comercial o seguimiento activo y, como máximo, 24 meses
            desde tu último contacto. Después se eliminan.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">Tus derechos</h2>
          <p>
            Puedes pedir en cualquier momento acceder a tus datos, corregirlos o eliminarlos, y
            retirar tu consentimiento, escribiendo a{" "}
            <a href={`mailto:${SITE.privacyEmail}`} className="font-medium text-indigo-600 underline">
              {SITE.privacyEmail}
            </a>
            . Atenderemos tu solicitud en un plazo máximo de 10 días hábiles.
          </p>
        </section>
      </article>
    </main>
  );
}
