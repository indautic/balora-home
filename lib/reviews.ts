import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";

export type Review = {
  id: string;
  author: string;
  quote: string;
  context: string | null;
  published: boolean;
  sortOrder: number;
};

type ReviewRow = {
  id: string;
  author: string;
  quote: string;
  context: string | null;
  published: number;
  sort_order: number;
};

function hydrate(row: ReviewRow): Review {
  return {
    id: row.id,
    author: row.author,
    quote: row.quote,
    context: row.context,
    published: !!row.published,
    sortOrder: row.sort_order,
  };
}

export function getPublishedReviews(): Review[] {
  const rows = db
    .prepare(
      "SELECT * FROM reviews WHERE published = 1 ORDER BY sort_order ASC, created_at DESC"
    )
    .all() as ReviewRow[];
  return rows.map(hydrate);
}

export function getAllReviews(): Review[] {
  const rows = db
    .prepare("SELECT * FROM reviews ORDER BY sort_order ASC, created_at DESC")
    .all() as ReviewRow[];
  return rows.map(hydrate);
}

export function getReview(id: string): Review | null {
  const row = db.prepare("SELECT * FROM reviews WHERE id = ?").get(id) as
    | ReviewRow
    | undefined;
  return row ? hydrate(row) : null;
}

export function createReview(input: {
  author: string;
  quote: string;
  context?: string;
}): string {
  const id = randomUUID();
  const maxOrder = (
    db.prepare("SELECT MAX(sort_order) as m FROM reviews").get() as {
      m: number | null;
    }
  ).m;
  db.prepare(
    `INSERT INTO reviews (id, author, quote, context, sort_order)
     VALUES (@id, @author, @quote, @context, @sort_order)`
  ).run({
    id,
    author: input.author,
    quote: input.quote,
    context: input.context || null,
    sort_order: (maxOrder ?? -1) + 1,
  });
  return id;
}

export function updateReview(
  id: string,
  input: { author: string; quote: string; context?: string; published: boolean }
) {
  db.prepare(
    `UPDATE reviews SET author=@author, quote=@quote, context=@context, published=@published
     WHERE id=@id`
  ).run({
    id,
    author: input.author,
    quote: input.quote,
    context: input.context || null,
    published: input.published ? 1 : 0,
  });
}

export function deleteReview(id: string) {
  db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
}
