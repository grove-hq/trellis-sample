import { NextResponse } from "next/server";
import { userById } from "@/db/tenant-db";
import { sealSession, SESSION_COOKIE } from "@/proxy";

// The stand-in login: no password, it signs in whichever demo user was picked.
// A route handler and not a server action, so the login page takes no POST.
export async function POST(request: Request): Promise<Response> {
  const user = userById(String((await request.formData()).get("userId")));
  if (!user) return NextResponse.redirect(new URL("/login", request.url), 303);
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set(SESSION_COOKIE, sealSession(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}
