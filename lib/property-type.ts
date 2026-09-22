/**
 * There's no dedicated "tipo de propiedad" field in the data model (the
 * admin app that owns the database lives in a separate repo, so adding one
 * means coordinating a migration there too). Until that exists, derive a
 * filterable type from the title/tag text the admin already fills in —
 * good enough for a filter, and it improves automatically as listings use
 * clearer titles, no schema change required.
 */
const TYPE_RULES: { type: string; keywords: RegExp }[] = [
  { type: "Terreno", keywords: /\b(terreno|solar|parcela)\b/i },
  { type: "Villa", keywords: /\bvilla\b/i },
  { type: "Chalet", keywords: /\bchalet\b/i },
  { type: "Ático", keywords: /\bático\b/i },
  { type: "Dúplex", keywords: /\bd[uú]plex\b/i },
  { type: "Piso", keywords: /\b(piso|apartamento)\b/i },
  { type: "Casa", keywords: /\bcasa\b/i },
  { type: "Local", keywords: /\blocal\b/i },
];

export function inferPropertyType(title: string, tag?: string | null): string {
  const haystack = `${tag ?? ""} ${title}`;
  for (const rule of TYPE_RULES) {
    if (rule.keywords.test(haystack)) return rule.type;
  }
  return "Vivienda";
}
