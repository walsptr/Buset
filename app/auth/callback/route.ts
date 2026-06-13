import { NextResponse } from "next/server";

import { hasSupabaseAuthEnv } from "@/lib/auth/env";
import { createSessionCookie } from "@/lib/auth/session-cookie";
import { createSupabaseServerClient } from "@/lib/auth/supabase/server";
import { upsertLocalUserFromAuthUser } from "@/lib/auth/user-sync";
import { createBusetSession } from "@/services/auth-session-service";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = requestUrl.searchParams.get("next") ?? "/dashboard";

  if (!hasSupabaseAuthEnv() || !code) {
    return NextResponse.redirect(new URL("/login", requestUrl.origin));
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(new URL("/login?error=callback", requestUrl.origin));
  }

  let syncedUser;

  try {
    syncedUser = await upsertLocalUserFromAuthUser(data.user);
  } catch {
    return NextResponse.redirect(new URL("/login?error=identity-conflict", requestUrl.origin));
  }

  if (!syncedUser.isActive) {
    return NextResponse.redirect(new URL("/login?error=inactive", requestUrl.origin));
  }

  const session = await createBusetSession({
    userId: syncedUser.id,
    provider: "supabase",
  });
  const response = NextResponse.redirect(new URL(nextPath, requestUrl.origin));
  response.cookies.set(createSessionCookie(session.token, session.expiresAt));

  return response;
}
