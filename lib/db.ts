import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { DATA_DIR } from "@/lib/paths";

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });

const dbPath = path.join(DATA_DIR, "balora.db");

declare global {
  var __baloraDb: Database.Database | undefined;
}

export const db = global.__baloraDb ?? new Database(dbPath);
if (process.env.NODE_ENV !== "production") global.__baloraDb = db;

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

db.exec(`
  CREATE TABLE IF NOT EXISTS properties (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    price TEXT NOT NULL,
    price_before TEXT,
    tag TEXT,
    details TEXT NOT NULL DEFAULT '[]',
    idealista_url TEXT NOT NULL DEFAULT '',
    video_url TEXT,
    published INTEGER NOT NULL DEFAULT 1,
    archived INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS property_photos (
    id TEXT PRIMARY KEY,
    property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    author TEXT NOT NULL,
    quote TEXT NOT NULL,
    context TEXT,
    published INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL UNIQUE,
    property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
    idealista_ad_code TEXT,
    contact_name TEXT NOT NULL,
    contact_phone TEXT,
    message TEXT,
    received_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Lightweight migration for databases created before `video_url`/`archived`
// existed on `properties` (better-sqlite3 has no migration runner of its own).
function ensureColumn(table: string, column: string, ddl: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as {
    name: string;
  }[];
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}
ensureColumn("properties", "video_url", "video_url TEXT");
ensureColumn("properties", "archived", "archived INTEGER NOT NULL DEFAULT 0");

export function seedIfEmpty(
  seedProperties: Array<{
    id: string;
    title: string;
    location: string;
    price: string;
    priceBefore?: string;
    tag?: string;
    details: string[];
    href: string;
  }>
) {
  const count = (
    db.prepare("SELECT COUNT(*) as c FROM properties").get() as { c: number }
  ).c;
  if (count > 0) return;

  const insert = db.prepare(
    `INSERT INTO properties (id, title, location, price, price_before, tag, details, idealista_url, sort_order)
     VALUES (@id, @title, @location, @price, @priceBefore, @tag, @details, @href, @sort_order)`
  );

  const tx = db.transaction((rows: typeof seedProperties) => {
    rows.forEach((p, i) => {
      insert.run({
        id: p.id,
        title: p.title,
        location: p.location,
        price: p.price,
        priceBefore: p.priceBefore ?? null,
        tag: p.tag ?? null,
        details: JSON.stringify(p.details),
        href: p.href,
        sort_order: i,
      });
    });
  });

  tx(seedProperties);
}
