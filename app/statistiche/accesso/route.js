// Login della dashboard con un normale invio di modulo (POST), senza Server Action:
// funziona anche se la pagina era aperta da prima di un nuovo deploy.
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_PATH,
  authConfigProblem,
  checkPassword,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/stats-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // alcuni browser non lo inviano: la password resta comunque obbligatoria
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

function back(request, error) {
  const url = new URL(SESSION_PATH, request.url);
  if (error) url.searchParams.set("errore", error);
  return NextResponse.redirect(url, 303);
}

export async function POST(request) {
  if (!sameOrigin(request)) return back(request, "origine");
  if (authConfigProblem()) return back(request, "config");

  let password = "";
  try {
    const form = await request.formData();
    const value = form.get("password");
    password = typeof value === "string" ? value : "";
  } catch {
    return back(request, "password");
  }

  if (!checkPassword(password)) {
    // piccolo ritardo per rendere più lenti i tentativi a ripetizione
    await new Promise((r) => setTimeout(r, 800));
    return back(request, "password");
  }

  const response = back(request, null);
  response.cookies.set(SESSION_COOKIE, createSessionToken(), sessionCookieOptions());
  return response;
}

export function GET(request) {
  return back(request, null);
}
