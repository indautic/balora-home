import { randomUUID } from "node:crypto";
import { db, seedIfEmpty } from "@/lib/db";
import { seedProperties } from "@/lib/seed-data";

seedIfEmpty(seedProperties);

export type Photo = { id: string; url: string };

export type Property = {
  id: string;
  title: string;
  location: string;
  price: string;
  priceBefore?: string | null;
  tag?: string | null;
  details: string[];
  /** Dato INTERNO (solo para casar leads por código de anuncio). Nunca se pinta ni se enlaza en la web. */
  idealistaUrl: string;
  videoUrl?: string | null;
  published: boolean;
  archived: boolean;
  sortOrder: number;
  photos: Photo[];
  coverPhoto: string | null;
};

/** Lo que puede llegar al navegador de un visitante: sin el dato interno idealistaUrl. */
export type PublicProperty = Omit<Property, "idealistaUrl">;

function toPublic(p: Property): PublicProperty {
  const { idealistaUrl, ...rest } = p;
  void idealistaUrl;
  return rest;
}

type PropertyRow = {
  id: string;
  title: string;
  location: string;
  price: string;
  price_before: string | null;
  tag: string | null;
  details: string;
  idealista_url: string;
  video_url: string | null;
  published: number;
  archived: number;
  sort_order: number;
};

type PhotoRow = { id: string; property_id: string; url: string; sort_order: number };

function hydrate(row: PropertyRow, photos: PhotoRow[]): Property {
  const own = photos
    .filter((p) => p.property_id === row.id)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((p) => ({ id: p.id, url: p.url }));
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    price: row.price,
    priceBefore: row.price_before,
    tag: row.tag,
    details: JSON.parse(row.details),
    idealistaUrl: row.idealista_url,
    videoUrl: row.video_url,
    published: !!row.published,
    archived: !!row.archived,
    sortOrder: row.sort_order,
    photos: own,
    coverPhoto: own[0]?.url ?? null,
  };
}

/** Live on the public site: published and not archived. */
export function getPublishedProperties(): PublicProperty[] {
  const rows = db
    .prepare(
      "SELECT * FROM properties WHERE published = 1 AND archived = 0 ORDER BY sort_order ASC, created_at DESC"
    )
    .all() as PropertyRow[];
  const photos = db.prepare("SELECT * FROM property_photos").all() as PhotoRow[];
  return rows.map((r) => toPublic(hydrate(r, photos)));
}

/** Admin dashboard's main list: published + drafts, excludes archived. */
export function getActiveProperties(): Property[] {
  const rows = db
    .prepare(
      "SELECT * FROM properties WHERE archived = 0 ORDER BY sort_order ASC, created_at DESC"
    )
    .all() as PropertyRow[];
  const photos = db.prepare("SELECT * FROM property_photos").all() as PhotoRow[];
  return rows.map((r) => hydrate(r, photos));
}

/** Archived (soft-deleted, recoverable) properties — e.g. seasonal rentals taken down. */
export function getArchivedProperties(): Property[] {
  const rows = db
    .prepare(
      "SELECT * FROM properties WHERE archived = 1 ORDER BY created_at DESC"
    )
    .all() as PropertyRow[];
  const photos = db.prepare("SELECT * FROM property_photos").all() as PhotoRow[];
  return rows.map((r) => hydrate(r, photos));
}

export function getProperty(id: string): Property | null {
  const row = db.prepare("SELECT * FROM properties WHERE id = ?").get(id) as
    | PropertyRow
    | undefined;
  if (!row) return null;
  const photos = db
    .prepare("SELECT * FROM property_photos WHERE property_id = ?")
    .all(id) as PhotoRow[];
  return hydrate(row, photos);
}

/** Ficha pública: solo si está publicada y no archivada, y sin datos internos. */
export function getPublicProperty(id: string): PublicProperty | null {
  const p = getProperty(id);
  if (!p || !p.published || p.archived) return null;
  return toPublic(p);
}

export function getExistingPropertyIds(): Set<string> {
  const rows = db.prepare("SELECT id FROM properties").all() as { id: string }[];
  return new Set(rows.map((r) => r.id));
}

export function photoExists(photoId: string): boolean {
  return !!db.prepare("SELECT 1 FROM property_photos WHERE id = ?").get(photoId);
}

export function createProperty(input: {
  title: string;
  location: string;
  price: string;
  priceBefore?: string;
  tag?: string;
  details: string[];
  idealistaUrl: string;
  videoUrl?: string;
}): string {
  const id = randomUUID();
  const maxOrder = (
    db.prepare("SELECT MAX(sort_order) as m FROM properties").get() as {
      m: number | null;
    }
  ).m;
  db.prepare(
    `INSERT INTO properties (id, title, location, price, price_before, tag, details, idealista_url, video_url, sort_order)
     VALUES (@id, @title, @location, @price, @priceBefore, @tag, @details, @href, @videoUrl, @sort_order)`
  ).run({
    id,
    title: input.title,
    location: input.location,
    price: input.price,
    priceBefore: input.priceBefore || null,
    tag: input.tag || null,
    details: JSON.stringify(input.details),
    href: input.idealistaUrl,
    videoUrl: input.videoUrl || null,
    sort_order: (maxOrder ?? -1) + 1,
  });
  return id;
}

export function updateProperty(
  id: string,
  input: {
    title: string;
    location: string;
    price: string;
    priceBefore?: string;
    tag?: string;
    details: string[];
    idealistaUrl: string;
    videoUrl?: string;
    published: boolean;
  }
) {
  db.prepare(
    `UPDATE properties SET title=@title, location=@location, price=@price,
     price_before=@priceBefore, tag=@tag, details=@details, idealista_url=@href,
     video_url=@videoUrl, published=@published WHERE id=@id`
  ).run({
    id,
    title: input.title,
    location: input.location,
    price: input.price,
    priceBefore: input.priceBefore || null,
    tag: input.tag || null,
    details: JSON.stringify(input.details),
    href: input.idealistaUrl,
    videoUrl: input.videoUrl || null,
    published: input.published ? 1 : 0,
  });
}

export function deleteProperty(id: string) {
  db.prepare("DELETE FROM properties WHERE id = ?").run(id);
}

/** Soft-delete: hide from the site but keep the fiche, photos and all data intact. */
export function archiveProperty(id: string) {
  db.prepare("UPDATE properties SET archived = 1, published = 0 WHERE id = ?").run(id);
}

/** Bring an archived property back as an unpublished draft, ready to edit and republish. */
export function restoreProperty(id: string) {
  db.prepare("UPDATE properties SET archived = 0 WHERE id = ?").run(id);
}

export function reorderProperties(orderedIds: string[]) {
  const stmt = db.prepare("UPDATE properties SET sort_order = ? WHERE id = ?");
  const tx = db.transaction((ids: string[]) => {
    ids.forEach((id, i) => stmt.run(i, id));
  });
  tx(orderedIds);
}

/** Fija el orden de las fotos; la primera es la portada. */
export function reorderPhotos(propertyId: string, orderedPhotoIds: string[]) {
  const stmt = db.prepare(
    "UPDATE property_photos SET sort_order = ? WHERE id = ? AND property_id = ?"
  );
  db.transaction((ids: string[]) => {
    ids.forEach((photoId, i) => stmt.run(i, photoId, propertyId));
  })(orderedPhotoIds);
}

export function addPhoto(propertyId: string, url: string) {
  const maxOrder = (
    db
      .prepare("SELECT MAX(sort_order) as m FROM property_photos WHERE property_id = ?")
      .get(propertyId) as { m: number | null }
  ).m;
  db.prepare(
    "INSERT INTO property_photos (id, property_id, url, sort_order) VALUES (?, ?, ?, ?)"
  ).run(randomUUID(), propertyId, url, (maxOrder ?? -1) + 1);
}

export function deletePhoto(photoId: string): string | null {
  const row = db
    .prepare("SELECT url FROM property_photos WHERE id = ?")
    .get(photoId) as { url: string } | undefined;
  db.prepare("DELETE FROM property_photos WHERE id = ?").run(photoId);
  return row?.url ?? null;
}

export function getPhotosForProperty(propertyId: string) {
  return db
    .prepare(
      "SELECT * FROM property_photos WHERE property_id = ? ORDER BY sort_order ASC"
    )
    .all(propertyId) as PhotoRow[];
}
