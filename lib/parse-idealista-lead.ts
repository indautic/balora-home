export type ParsedLead = {
  contactName: string;
  propertyTitleHint: string;
  contactPhone: string | null;
  message: string | null;
  idealistaAdCode: string | null;
};

const SUBJECT_RE = /^Nuevo mensaje de (.+?) sobre tu inmueble,\s*(.+)$/i;
const AD_CODE_RE = /C[oó]digo del anuncio:\s*(\d+)/i;
// Spanish phone numbers as idealista formats them, e.g. "682 67 78 37" or "+34 682 67 78 37".
const PHONE_RE = /(?:\+34[\s.-]?)?\b\d{2,3}[\s.-]?\d{2,3}[\s.-]?\d{2}[\s.-]?\d{2}\b/;
const FOOTER_RE = /Responder desde idealista|Tambi[eé]n puedes responderle/i;

/**
 * Only the subject reliably identifies "this is a lead email" — the body is
 * idealista's HTML-to-text rendering and its exact whitespace can shift, so
 * phone/message extraction stays best-effort and is verified against a real
 * sample in scripts/verify-parser.ts rather than assumed correct.
 */
export function parseIdealistaLead(
  subject: string,
  bodyText: string
): ParsedLead | null {
  const subjectMatch = subject.match(SUBJECT_RE);
  if (!subjectMatch) return null;

  const contactName = subjectMatch[1].trim();
  const propertyTitleHint = subjectMatch[2].trim();

  const adCodeMatch = bodyText.match(AD_CODE_RE);
  const idealistaAdCode = adCodeMatch ? adCodeMatch[1] : null;

  const phoneMatch = PHONE_RE.exec(bodyText);
  const contactPhone = phoneMatch ? phoneMatch[0].replace(/[\s.-]/g, "") : null;
  const afterPhoneIndex = phoneMatch
    ? phoneMatch.index + phoneMatch[0].length
    : 0;

  const rest = bodyText.slice(afterPhoneIndex);
  const footerMatch = rest.search(FOOTER_RE);
  const messageRaw = footerMatch === -1 ? rest : rest.slice(0, footerMatch);
  const message = messageRaw.trim().length > 0 ? messageRaw.trim() : null;

  return { contactName, propertyTitleHint, contactPhone, message, idealistaAdCode };
}
