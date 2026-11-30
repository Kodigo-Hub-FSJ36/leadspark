/** Datos públicos de la empresa usados en la web y en el aviso de privacidad. */
export const SITE = {
  name: "LeadSpark",
  legalName: "LeadSpark Marketing Digital, S.A. de C.V.",
  city: "San Salvador, El Salvador",
  /** Buzón para ejercer derechos sobre los datos personales. */
  privacyEmail: "privacidad@leadspark.example",
} as const;

/**
 * Versión vigente del aviso de privacidad. Se guarda con cada lead para saber
 * qué texto aceptó. Cambiarla cada vez que cambie el contenido del aviso.
 */
export const PRIVACY_POLICY_VERSION = "2026-11-30";
