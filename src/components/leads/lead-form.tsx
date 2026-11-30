"use client";

import Link from "next/link";
import { useState } from "react";

import { submitLeadAction } from "@/actions/lead-actions";
import { FieldError } from "@/components/ui/field-error";
import { FormMessage } from "@/components/ui/form-message";
import { inputClass, labelClass, primaryButtonClass } from "@/components/ui/styles";
import { useFormAction } from "@/hooks/use-form-action";
import { HONEYPOT_FIELD, SERVICE_LABELS, SERVICES, UTM_FIELDS } from "@/lib/validations/lead";

import { TurnstileWidget } from "./turnstile-widget";

type LeadFormProps = {
  /** Site key pública de Turnstile; sin ella el formulario no puede enviarse. */
  turnstileSiteKey: string | undefined;
};

/** Copia los parámetros UTM de la URL de llegada al envío (F4). */
function appendUtmParams(formData: FormData): void {
  const params = new URLSearchParams(window.location.search);
  for (const field of UTM_FIELDS) {
    const value = params.get(field);
    if (value) formData.set(field, value);
  }
}

export function LeadForm({ turnstileSiteKey }: LeadFormProps) {
  // Cambia en cada envío para volver a montar el CAPTCHA: sus tokens son de un solo uso.
  const [captchaKey, setCaptchaKey] = useState(0);
  const { state, formAction, isPending, handleSubmit } = useFormAction(submitLeadAction, {
    prepare: appendUtmParams,
    onSubmit: () => setCaptchaKey((key) => key + 1),
  });
  const fieldErrors = state.fieldErrors;

  if (state.success) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <p className="text-lg font-semibold text-emerald-900">¡Gracias! Recibimos tu solicitud.</p>
        <p className="mt-2 text-sm text-emerald-800">
          Un ejecutivo de LeadSpark te contactará en menos de 24 horas hábiles.
        </p>
      </div>
    );
  }

  /** Atributos comunes de cada campo, enlazando su mensaje de error para accesibilidad. */
  function fieldProps(name: string) {
    const hasError = Boolean(fieldErrors?.[name]);
    return {
      id: name,
      name,
      "aria-invalid": hasError ? true : undefined,
      "aria-describedby": hasError ? `${name}-error` : undefined,
    };
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <div>
        <label htmlFor="name" className={labelClass}>
          Nombre completo
        </label>
        <input {...fieldProps("name")} type="text" autoComplete="name" required className={inputClass} />
        <FieldError id="name-error" messages={fieldErrors?.["name"]} />
      </div>

      <div>
        <label htmlFor="company" className={labelClass}>
          Empresa <span className="font-normal text-slate-500">(opcional)</span>
        </label>
        <input {...fieldProps("company")} type="text" autoComplete="organization" className={inputClass} />
        <FieldError id="company-error" messages={fieldErrors?.["company"]} />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Correo electrónico
        </label>
        <input {...fieldProps("email")} type="email" autoComplete="email" required className={inputClass} />
        <FieldError id="email-error" messages={fieldErrors?.["email"]} />
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          Teléfono o WhatsApp
        </label>
        <input
          {...fieldProps("phone")}
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="7000-0000"
          required
          className={inputClass}
        />
        <FieldError id="phone-error" messages={fieldErrors?.["phone"]} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="service" className={labelClass}>
          ¿Qué servicio te interesa?
        </label>
        <select {...fieldProps("service")} defaultValue="" required className={inputClass}>
          <option value="" disabled>
            Elige una opción
          </option>
          {SERVICES.map((service) => (
            <option key={service} value={service}>
              {SERVICE_LABELS[service]}
            </option>
          ))}
        </select>
        <FieldError id="service-error" messages={fieldErrors?.["service"]} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="message" className={labelClass}>
          Cuéntanos sobre tu negocio <span className="font-normal text-slate-500">(opcional)</span>
        </label>
        <textarea {...fieldProps("message")} rows={4} maxLength={1000} className={inputClass} />
        <FieldError id="message-error" messages={fieldErrors?.["message"]} />
      </div>

      {/* F3 · Honeypot: oculto para personas y lectores de pantalla. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={HONEYPOT_FIELD}>No completes este campo</label>
        <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* F2 · Consentimiento explícito. */}
      <div className="sm:col-span-2">
        <div className="flex items-start gap-3">
          <input
            {...fieldProps("consent")}
            type="checkbox"
            required
            className="mt-0.5 size-4 shrink-0 accent-indigo-600"
          />
          <label htmlFor="consent" className="text-sm text-slate-700">
            Acepto que LeadSpark use mis datos para contactarme sobre mi solicitud, según el{" "}
            <Link
              href="/privacidad"
              target="_blank"
              className="font-medium text-indigo-600 underline hover:text-indigo-500"
            >
              aviso de privacidad
            </Link>
            .
          </label>
        </div>
        <FieldError id="consent-error" messages={fieldErrors?.["consent"]} />
      </div>

      <div className="sm:col-span-2">
        {turnstileSiteKey ? (
          <TurnstileWidget key={captchaKey} siteKey={turnstileSiteKey} />
        ) : (
          <FormMessage tone="error">
            La verificación anti-spam no está configurada. El formulario no puede enviarse.
          </FormMessage>
        )}
      </div>

      {!state.success && state.error ? (
        <div className="sm:col-span-2">
          <FormMessage tone="error">{state.error}</FormMessage>
        </div>
      ) : null}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isPending || !turnstileSiteKey}
          className={`${primaryButtonClass} w-full sm:w-auto`}
        >
          {isPending ? "Enviando…" : "Solicitar cotización"}
        </button>
      </div>
    </form>
  );
}
