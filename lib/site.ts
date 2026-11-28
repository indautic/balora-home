/** URL pública del sitio (p. ej. https://balorahome.example). Vacía hasta que haya dominio. */
export const SITE_URL = (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "");

export const SITE_NAME = "Balora Home";
