/**
 * La API /api/admin/** solo la usa el panel desde dentro de la propia máquina.
 * Una petición es "interna" si no pasa por Cloudflare (cf-connecting-ip /
 * cf-ray) y su cabecera Host es exactamente la del bucle local.
 */
const INTERNAL_HOST = process.env.BALORA_INTERNAL_HOST || "127.0.0.1:3000";

export function isInternalRequest(headers: Headers): boolean {
  if (headers.has("cf-connecting-ip") || headers.has("cf-ray")) return false;
  return headers.get("host") === INTERNAL_HOST;
}
