import path from "node:path";

/**
 * Carpeta de datos (base de datos SQLite y fotos subidas).
 * En producción se fija con BALORA_DATA_DIR (p. ej. /var/lib/balora-home);
 * en desarrollo, por defecto ./data.
 */
export const DATA_DIR = path.resolve(/*turbopackIgnore: true*/
  process.env.BALORA_DATA_DIR || path.join(process.cwd(), "data")
);

export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
