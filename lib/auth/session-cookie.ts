import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

const COOKIE_NAME = "buset_session";

export function getSessionCookieName() {
  return COOKIE_NAME;
}

export function createSessionCookie(
  token: string,
  expiresAt: Date
): Pick<ResponseCookie, "name" | "value" | "httpOnly" | "sameSite" | "secure" | "path" | "expires"> {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export function createExpiredSessionCookie(): Pick<
  ResponseCookie,
  "name" | "value" | "httpOnly" | "sameSite" | "secure" | "path" | "expires"
> {
  return createSessionCookie("", new Date(0));
}
