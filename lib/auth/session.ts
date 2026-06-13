import { cache } from "react";

import type { DashboardUser } from "@/lib/auth/types";
import { getSessionTokenFromCookies } from "@/lib/auth/request-session";
import { getDashboardUserFromSessionToken } from "@/services/auth-session-service";

export const getCurrentSession = cache(async () => {
  const token = await getSessionTokenFromCookies();
  return token ? { token } : null;
});

export const getCurrentDashboardUser = cache(async (): Promise<DashboardUser | null> => {
  const session = await getCurrentSession();

  if (!session?.token) {
    return null;
  }

  return getDashboardUserFromSessionToken(session.token);
});
