/**
 * Standalone check of parseIdealistaLead against a real lead email (pasted
 * by the client), so the regex-based extraction can be validated without
 * IMAP credentials. Run with: npx tsx scripts/verify-parser.ts
 */
import { parseIdealistaLead } from "../lib/parse-idealista-lead";

const subject =
  "Nuevo mensaje de Fran Domínguez sobre tu inmueble, Piso en Espoz I Mina, Centre, Rubí";

const bodyText = `idealista.com
Tienes un nuevo mensaje que espera tu respuesta

Fran Domínguez
682 67 78 37
Hola,
me interesa este piso y me gustaría hacer una visita cualquier día de la
semana que viene a partir de las 19h.
Un saludo
Responder desde idealista/tools
También puedes responderle
contestando a este email

Piso en Espoz I Mina, Centre, Rubí

Código del anuncio: 111517455

250.000 €`;

const result = parseIdealistaLead(subject, bodyText);

const expected = {
  contactName: "Fran Domínguez",
  propertyTitleHint: "Piso en Espoz I Mina, Centre, Rubí",
  contactPhone: "682677837",
  idealistaAdCode: "111517455",
};

let failed = false;
function check(label: string, actual: unknown, expectedValue: unknown) {
  const pass = actual === expectedValue;
  if (!pass) failed = true;
  console.log(
    `${pass ? "PASS" : "FAIL"} ${label}: got ${JSON.stringify(actual)}${
      pass ? "" : `, expected ${JSON.stringify(expectedValue)}`
    }`
  );
}

check("contactName", result?.contactName, expected.contactName);
check("propertyTitleHint", result?.propertyTitleHint, expected.propertyTitleHint);
check("contactPhone", result?.contactPhone, expected.contactPhone);
check("idealistaAdCode", result?.idealistaAdCode, expected.idealistaAdCode);
console.log("message:", JSON.stringify(result?.message));

if (failed) {
  console.error("\nverify-parser: FAILED");
  process.exit(1);
} else {
  console.log("\nverify-parser: OK");
}
