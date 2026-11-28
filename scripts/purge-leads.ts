/**
 * Borra los leads con más de LEADS_RETENCION_DIAS días (por defecto 365).
 * Pensado para ejecutarse a diario (timer de systemd). Solo imprime cuántos
 * ha borrado; nunca datos de los leads.
 *
 *   npm run purge-leads
 */
import { purgeLeadsOlderThan } from "../lib/leads";

const raw = process.env.LEADS_RETENCION_DIAS;
const days = raw === undefined || raw === "" ? 365 : Number(raw);

if (!Number.isInteger(days) || days < 30 || days > 3650) {
  console.error(
    "LEADS_RETENCION_DIAS no es válido (entero entre 30 y 3650). No se ha borrado nada."
  );
  process.exit(1);
}

const deleted = purgeLeadsOlderThan(days);
console.log(`Retención de ${days} días: ${deleted} lead(s) borrado(s).`);
