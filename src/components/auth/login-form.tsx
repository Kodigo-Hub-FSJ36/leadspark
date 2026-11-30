"use client";

import { loginAction } from "@/actions/auth-actions";
import { FieldError } from "@/components/ui/field-error";
import { FormMessage } from "@/components/ui/form-message";
import { inputClass, labelClass, primaryButtonClass } from "@/components/ui/styles";
import { useFormAction } from "@/hooks/use-form-action";

/** Formulario de acceso del equipo (F6). Si tiene éxito, la acción redirige al panel. */
export function LoginForm() {
  const { state, formAction, isPending, handleSubmit } = useFormAction(loginAction);
  const fieldErrors = state.fieldErrors;

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="email" className={labelClass}>
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={fieldErrors?.["email"] ? true : undefined}
          aria-describedby={fieldErrors?.["email"] ? "email-error" : undefined}
          className={inputClass}
        />
        <FieldError id="email-error" messages={fieldErrors?.["email"]} />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={fieldErrors?.["password"] ? true : undefined}
          aria-describedby={fieldErrors?.["password"] ? "password-error" : undefined}
          className={inputClass}
        />
        <FieldError id="password-error" messages={fieldErrors?.["password"]} />
      </div>

      {!state.success && state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}

      <button type="submit" disabled={isPending} className={`${primaryButtonClass} w-full`}>
        {isPending ? "Entrando…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
