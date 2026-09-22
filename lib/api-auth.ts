import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

/**
 * Guards the internal /api/admin/** routes used by the separate, local-only
 * admin app (see balora-home-admin) — a shared-secret bearer token instead
 * of a browser cookie session, since these are server-to-server calls with
 * no browser involved. Every handler must call this first, the same way
 * every mutating Server Action used to call requireAdminSession(): a route
 * is reachable directly over HTTP regardless of what UI would normally lead
 * to it.
 */
export function requireApiKey(request: Request): NextResponse | null {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    return NextResponse.json(
      { error: "El servidor no tiene configurado ADMIN_API_KEY." },
      { status: 500 }
    );
  }

  const header = request.headers.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const a = Buffer.from(token.padEnd(expected.length, "\0"));
  const b = Buffer.from(expected.padEnd(token.length, "\0"));
  const valid =
    a.length === b.length && timingSafeEqual(a, b) && token.length === expected.length;

  if (!valid) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  return null;
}
