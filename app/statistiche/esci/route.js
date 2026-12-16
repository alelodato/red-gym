// Logout della dashboard: cancella il cookie di amministrazione e torna al login.
import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_PATH, sessionCookieOptions } from "@/lib/stats-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request) {
  const response = NextResponse.redirect(new URL(SESSION_PATH, request.url), 303);
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  return response;
}

export function GET(request) {
  return NextResponse.redirect(new URL(SESSION_PATH, request.url), 303);
}
