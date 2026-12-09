import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  FORM_COOKIE,
  FORM_COOKIE_MAX_AGE,
  getDropState,
} from "./lib/config";
import { verifyAccessToken } from "./lib/access";
import { createFormToken } from "./lib/form-token";

const PUBLIC = [
  "/_next",
  "/images",
  "/fonts",
  "/squad-mark.svg",
  "/icon.svg",
  "/favicon.ico",
  "/robots.txt",
  "/waitlist.html",
  "/waitlist.css",
  "/waitlist.js",
  "/api/waitlist",
  "/api/access",
  "/access",
];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const state = getDropState();

  if (state === "live") {
    if (pathname === "/waitlist" || pathname === "/waitlist.html") {
      return NextResponse.redirect(new URL("/", request.url), 307);
    }
    return NextResponse.next();
  }

  // Both URLs stamp a form start time. A direct visit to the .html file must
  // get the cookie too, or its first submit would look like a fast bot post.
  if (pathname === "/waitlist" || pathname === "/waitlist.html") {
    const response =
      pathname === "/waitlist"
        ? NextResponse.rewrite(new URL("/waitlist.html", request.url))
        : NextResponse.next();
    response.cookies.set(FORM_COOKIE, await createFormToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: FORM_COOKIE_MAX_AGE,
    });
    return response;
  }

  if (PUBLIC.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  const allowed = await verifyAccessToken(token, process.env.DROP_PASSWORD);

  if (allowed) return NextResponse.next();

  return NextResponse.redirect(new URL("/waitlist", request.url), 307);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
