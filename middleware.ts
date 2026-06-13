import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getSessionCookieName } from "@/lib/auth/session-cookie";

const protectedPrefixes = ["/dashboard", "/buckets", "/settings"];
const guestOnlyPrefixes = ["/login", "/register"];

function isProtectedPath(pathname: string) {
  return protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isGuestOnlyPath(pathname: string) {
  return guestOnlyPrefixes.some((prefix) => pathname === prefix);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(getSessionCookieName())?.value);
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  if (isProtectedPath(pathname) && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isGuestOnlyPath(pathname) && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
