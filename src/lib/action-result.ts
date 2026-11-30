/** Resultado tipado que devuelven todas las Server Actions. */
export type ActionResult = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export const INITIAL_ACTION_RESULT: ActionResult = { success: false };
