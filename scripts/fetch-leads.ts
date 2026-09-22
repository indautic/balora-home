/**
 * Reads idealista "new message" notifications from the agency's mailbox and
 * stores them as leads in the Balora Home database, so they show up in
 * /admin/leads without anyone touching Gmail.
 *
 * Read-only: never marks messages as seen, moves or deletes anything.
 * Idempotent: re-running is safe, leads are deduped by the email's Message-ID.
 *
 * Usage:
 *   npm run fetch-leads            # scans and writes new leads
 *   npm run fetch-leads -- --dry-run   # scans and prints what it would write
 *
 * Required env vars (see .env.example): IMAP_HOST, IMAP_USER, IMAP_APP_PASSWORD.
 */
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { parseIdealistaLead } from "../lib/parse-idealista-lead";
import { insertLeadIfNew } from "../lib/leads";

const LOOKBACK_DAYS = 14;
const SENDER = "reply@idealista.com";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta ${name} en las variables de entorno.`);
  }
  return value;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const client = new ImapFlow({
    host: process.env.IMAP_HOST || "imap.gmail.com",
    port: 993,
    secure: true,
    auth: {
      user: requireEnv("IMAP_USER"),
      pass: requireEnv("IMAP_APP_PASSWORD"),
    },
    logger: false,
  });

  await client.connect();

  let found = 0;
  let inserted = 0;

  try {
    const lock = await client.getMailboxLock("INBOX");
    try {
      const since = new Date();
      since.setDate(since.getDate() - LOOKBACK_DAYS);

      const uids = await client.search({ from: SENDER, since }, { uid: true });
      if (!uids || uids.length === 0) {
        console.log("No hay correos de idealista en el rango buscado.");
        return;
      }

      for await (const message of client.fetch(
        uids,
        { envelope: true, source: true },
        { uid: true }
      )) {
        const subject = message.envelope?.subject ?? "";
        if (!subject.startsWith("Nuevo mensaje de")) continue;
        if (!message.source) continue;

        found++;
        const messageId = message.envelope?.messageId ?? `uid-${message.uid}`;
        const parsedMail = await simpleParser(message.source);
        const bodyText = parsedMail.text ?? "";

        const parsed = parseIdealistaLead(subject, bodyText);
        if (!parsed) {
          console.warn(`No se pudo parsear el asunto: "${subject}"`);
          continue;
        }

        const receivedAt = new Date(message.envelope?.date ?? Date.now()).toISOString();

        if (dryRun) {
          console.log("--- lead detectado (dry-run, no se guarda) ---");
          console.log({ messageId, receivedAt, ...parsed });
          continue;
        }

        const wasNew = insertLeadIfNew({
          messageId,
          idealistaAdCode: parsed.idealistaAdCode,
          contactName: parsed.contactName,
          contactPhone: parsed.contactPhone,
          message: parsed.message,
          receivedAt,
        });
        if (wasNew) inserted++;
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }

  console.log(
    dryRun
      ? `Revisados ${found} correo(s) de idealista.`
      : `Revisados ${found} correo(s) de idealista, ${inserted} lead(s) nuevo(s) guardado(s).`
  );
}

main().catch((err) => {
  console.error("fetch-leads: error:", err);
  process.exit(1);
});
