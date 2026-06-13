import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

import { getSessionCookieName } from "@/lib/auth/session-cookie";

export async function getSessionTokenFromCookies() {
  const cookieStore = await cookies();
  return cookieStore.get(getSessionCookieName())?.value ?? null;
}

export function getSessionTokenFromRequest(request: NextRequest) {
  return request.cookies.get(getSessionCookieName())?.value ?? null;
}
