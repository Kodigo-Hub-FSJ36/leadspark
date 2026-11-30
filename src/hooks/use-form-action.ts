import { type FormEvent, startTransition, useActionState } from "react";

import { type ActionResult, INITIAL_ACTION_RESULT } from "@/lib/action-result";

type FormStateAction = (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;

type UseFormActionOptions = {
  /** Permite completar el `FormData` antes de enviarlo (p. ej. parámetros UTM). */
  prepare?: (formData: FormData) => void;
  /** Se ejecuta en cada envío, después de construir el `FormData`. */
  onSubmit?: () => void;
};

/**
 * `useActionState` + envío manual del formulario.
 *
 * Con `<form action={fn}>` React reinicia el formulario al terminar la acción,
 * también cuando hay errores de validación, y el usuario pierde lo escrito.
 * Despachando desde `onSubmit` dentro de `startTransition` se conservan los
 * valores; `action={formAction}` se mantiene para la mejora progresiva (sin JS).
 */
export function useFormAction(action: FormStateAction, options: UseFormActionOptions = {}) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_ACTION_RESULT);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    options.prepare?.(formData);
    options.onSubmit?.();
    startTransition(() => {
      formAction(formData);
    });
  }

  return { state, formAction, isPending, handleSubmit };
}
