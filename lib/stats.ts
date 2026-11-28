import { db } from "@/lib/db";
import { getLeads } from "@/lib/leads";

const TZ = "Europe/Madrid";

/** Instante (ISO UTC) en que empezó "hoy" en hora de Madrid. */
function startOfTodayMadrid(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const localAsUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second")
  );
  const offsetMs = localAsUtc - Math.floor(now.getTime() / 1000) * 1000;
  const midnightLocalAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"));
  return new Date(midnightLocalAsUtc - offsetMs).toISOString();
}

function countLeadsSince(iso: string): number {
  return (
    db.prepare("SELECT COUNT(*) AS c FROM leads WHERE received_at >= ?").get(iso) as {
      c: number;
    }
  ).c;
}

export function getSummary() {
  const props = db
    .prepare(
      `SELECT
         SUM(CASE WHEN archived = 0 AND published = 1 THEN 1 ELSE 0 END) AS published,
         SUM(CASE WHEN archived = 0 AND published = 0 THEN 1 ELSE 0 END) AS draft,
         SUM(CASE WHEN archived = 1 THEN 1 ELSE 0 END) AS archived
       FROM properties`
    )
    .get() as { published: number | null; draft: number | null; archived: number | null };

  const withoutPhotos = db
    .prepare(
      `SELECT id, title FROM properties p
       WHERE archived = 0 AND published = 1
         AND NOT EXISTS (SELECT 1 FROM property_photos ph WHERE ph.property_id = p.id)`
    )
    .all() as { id: string; title: string }[];

  const now = Date.now();
  const days = (n: number) => new Date(now - n * 24 * 3600 * 1000).toISOString();

  return {
    properties: {
      published: props.published ?? 0,
      draft: props.draft ?? 0,
      archived: props.archived ?? 0,
      publishedWithoutPhotos: withoutPhotos,
    },
    leads: {
      total: (db.prepare("SELECT COUNT(*) AS c FROM leads").get() as { c: number }).c,
      today: countLeadsSince(startOfTodayMadrid()),
      last7: countLeadsSince(days(7)),
      last30: countLeadsSince(days(30)),
      withStatusNew: (
        db.prepare("SELECT COUNT(*) AS c FROM leads WHERE status = 'new'").get() as {
          c: number;
        }
      ).c,
    },
    latestLeads: getLeads().slice(0, 5),
  };
}
