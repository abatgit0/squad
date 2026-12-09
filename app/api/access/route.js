import { NextResponse } from "next/server";
import { ACCESS_COOKIE, ACCESS_TTL_SECONDS } from "../../../lib/config";
import { createAccessToken } from "../../../lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function POST(request) {
  const configured = process.env.DROP_PASSWORD;
  if (!configured) return new NextResponse("Not found", { status: 404 });

  const form = await request.formData();
  const supplied = String(form.get("password") || "");

  if (!equal(supplied, configured)) {
    return NextResponse.redirect(new URL("/access?error=1", request.url), 303);
  }

  const token = await createAccessToken(configured);
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set(ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TTL_SECONDS,
  });
  return response;
}
