import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";

export type LeadStatus = "new" | "contacted" | "archived";

export type Lead = {
  id: string;
  messageId: string;
  propertyId: string | null;
  propertyTitle: string | null;
  idealistaAdCode: string | null;
  contactName: string;
  contactPhone: string | null;
  message: string | null;
  receivedAt: string;
  status: LeadStatus;
};

type LeadRow = {
  id: string;
  message_id: string;
  property_id: string | null;
  property_title: string | null;
  idealista_ad_code: string | null;
  contact_name: string;
  contact_phone: string | null;
  message: string | null;
  received_at: string;
  status: LeadStatus;
};

function hydrate(row: LeadRow): Lead {
  return {
    id: row.id,
    messageId: row.message_id,
    propertyId: row.property_id,
    propertyTitle: row.property_title,
    idealistaAdCode: row.idealista_ad_code,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    message: row.message,
    receivedAt: row.received_at,
    status: row.status,
  };
}

const SELECT_WITH_PROPERTY = `
  SELECT leads.*, properties.title AS property_title
  FROM leads
  LEFT JOIN properties ON properties.id = leads.property_id
`;

export function getLeads(): Lead[] {
  const rows = db
    .prepare(`${SELECT_WITH_PROPERTY} ORDER BY leads.received_at DESC`)
    .all() as LeadRow[];
  return rows.map(hydrate);
}

export function getNewLeadsCount(): number {
  return (
    db.prepare("SELECT COUNT(*) as c FROM leads WHERE status = 'new'").get() as {
      c: number;
    }
  ).c;
}

export function leadExists(id: string): boolean {
  return !!db.prepare("SELECT 1 FROM leads WHERE id = ?").get(id);
}

/** Derecho de supresión: borra un lead por completo. */
export function deleteLead(id: string) {
  db.prepare("DELETE FROM leads WHERE id = ?").run(id);
}

/** Borra los leads recibidos hace más de `days` días. Devuelve cuántos. */
export function purgeLeadsOlderThan(days: number): number {
  const cutoff = new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();
  return db.prepare("DELETE FROM leads WHERE received_at < ?").run(cutoff).changes;
}

export function updateLeadStatus(id: string, status: LeadStatus) {
  db.prepare("UPDATE leads SET status = ? WHERE id = ?").run(status, id);
}

/** Finds the property whose idealista_url embeds this ad code, e.g. /inmueble/111517455/. */
export function findPropertyIdByAdCode(adCode: string): string | null {
  const row = db
    .prepare(
      "SELECT id FROM properties WHERE idealista_url LIKE '%/inmueble/' || ? || '/%'"
    )
    .get(adCode) as { id: string } | undefined;
  return row?.id ?? null;
}

export type NewLead = {
  messageId: string;
  idealistaAdCode: string | null;
  contactName: string;
  contactPhone: string | null;
  message: string | null;
  receivedAt: string;
};

/** Idempotent on messageId — safe to call repeatedly for the same mailbox scan. */
export function insertLeadIfNew(lead: NewLead): boolean {
  const propertyId = lead.idealistaAdCode
    ? findPropertyIdByAdCode(lead.idealistaAdCode)
    : null;

  const result = db
    .prepare(
      `INSERT OR IGNORE INTO leads
        (id, message_id, property_id, idealista_ad_code, contact_name, contact_phone, message, received_at)
       VALUES (@id, @messageId, @propertyId, @idealistaAdCode, @contactName, @contactPhone, @message, @receivedAt)`
    )
    .run({
      id: randomUUID(),
      messageId: lead.messageId,
      propertyId,
      idealistaAdCode: lead.idealistaAdCode,
      contactName: lead.contactName,
      contactPhone: lead.contactPhone,
      message: lead.message,
      receivedAt: lead.receivedAt,
    });

  return result.changes > 0;
}
