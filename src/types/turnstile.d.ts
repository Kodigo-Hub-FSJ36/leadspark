/**
 * Tipos mínimos de la API de Cloudflare Turnstile (`window.turnstile`), que
 * carga el script externo. Solo se declara lo que usa la app.
 * Referencia: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
 */
type TurnstileRenderOptions = {
  sitekey: string;
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
  theme?: "light" | "dark" | "auto";
  language?: string;
  action?: string;
};

type TurnstileApi = {
  /** Devuelve el id del widget, o `undefined` si no se pudo renderizar. */
  render: (container: HTMLElement | string, options: TurnstileRenderOptions) => string | undefined;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export {};
