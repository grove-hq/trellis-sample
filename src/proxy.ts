import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { publicRouteFor } from "./proxy.public-routes";

// Stand-in for an auth provider's session: a cookie holding a user id and an
// HMAC over it. It lives in this file so the gate rests on no other app module.
export const SESSION_COOKIE = "session";

function signature(userId: string): Buffer {
  // next.config.ts sets a random secret at server start when none is configured.
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return createHmac("sha256", secret).update(userId).digest();
}

export function sealSession(userId: string): string {
  return `${userId}.${signature(userId).toString("base64url")}`;
}

/** The user id a cookie value was sealed for, or null when it was not sealed here. */
export function sessionUserId(value: string | undefined): string | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 1) return null;
  const userId = value.slice(0, dot);
  const given = Buffer.from(value.slice(dot + 1), "base64url");
  const expected = signature(userId);
  return given.length === expected.length && timingSafeEqual(given, expected) ? userId : null;
}

// The one gate in front of every route. It refuses by default: a request passes
// only with a session sealed here, or on a path and method listed in
// ./proxy.public-routes. Who the user is, and what they may read, comes after it.
export default function gate(request: NextRequest): Response {
  const { pathname } = request.nextUrl;
  if (publicRouteFor(pathname, request.method)) return NextResponse.next();
  if (sessionUserId(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const pageView = !pathname.startsWith("/api/") && (request.method === "GET" || request.method === "HEAD");
  if (pageView) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

export const config = {
  // Each exclusion ends where its name ends, so `/_next/staticity` and `/_next/imagex` are still gated.
  matcher: "/((?!_next/static/|_next/image$).*)",
};
