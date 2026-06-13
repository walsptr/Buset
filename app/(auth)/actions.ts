"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import type { AuthActionState } from "@/lib/auth/types";
import { hasSupabaseAuthEnv } from "@/lib/auth/env";
import { createExpiredSessionCookie, createSessionCookie, getSessionCookieName } from "@/lib/auth/session-cookie";
import { createSupabaseServerClient } from "@/lib/auth/supabase/server";
import { upsertLocalUserFromAuthUser } from "@/lib/auth/user-sync";
import { getLocalUserByEmail } from "@/repositories/user-repository";
import { createBusetSession, invalidateBusetSession } from "@/services/auth-session-service";
import { loginWithLocalPassword } from "@/services/local-auth-service";

const loginSchema = z.object({
  email: z.email("Masukkan email yang valid."),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

const registerSchema = loginSchema.extend({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter."),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter.")
    .max(32, "Username maksimal 32 karakter.")
    .regex(/^[a-z0-9-_.]+$/i, "Username hanya boleh berisi huruf, angka, dash, underscore, atau titik."),
});

function toErrorState(message: string, fieldErrors?: AuthActionState["fieldErrors"]): AuthActionState {
  return {
    status: "error",
    message,
    fieldErrors,
  };
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function setBusetSession(userId: string, provider: "local" | "supabase") {
  const session = await createBusetSession({
    userId,
    provider,
  });
  const cookieStore = await cookies();
  cookieStore.set(createSessionCookie(session.token, session.expiresAt));
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return toErrorState("Periksa kembali data login Anda.", {
      email: flattened.email?.[0],
      password: flattened.password?.[0],
    });
  }

  const localUser = await getLocalUserByEmail(parsed.data.email);

  if (localUser) {
    try {
      const authenticatedUser = await loginWithLocalPassword(parsed.data);
      await setBusetSession(authenticatedUser.id, "local");
      redirect("/dashboard");
    } catch (error) {
      return toErrorState(error instanceof Error ? error.message : "Login gagal. Silakan coba lagi.");
    }
  }

  if (!hasSupabaseAuthEnv()) {
    return toErrorState("Email atau password tidak valid.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return toErrorState(error?.message ?? "Login gagal. Silakan coba lagi.");
  }

  let syncedUser;

  try {
    syncedUser = await upsertLocalUserFromAuthUser(data.user);
  } catch (error) {
    return toErrorState(error instanceof Error ? error.message : "Sinkronisasi user Supabase gagal.");
  }

  if (!syncedUser.isActive) {
    return toErrorState("Akun user ini sedang nonaktif.");
  }

  await setBusetSession(syncedUser.id, "supabase");
  redirect("/dashboard");
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    fullName: getString(formData, "fullName"),
    username: getString(formData, "username"),
    email: getString(formData, "email"),
    password: getString(formData, "password"),
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return toErrorState("Periksa kembali data registrasi Anda.", {
      fullName: flattened.fullName?.[0],
      username: flattened.username?.[0],
      email: flattened.email?.[0],
      password: flattened.password?.[0],
    });
  }

  if (!hasSupabaseAuthEnv()) {
    return toErrorState(
      "Registrasi publik tidak tersedia saat Supabase Auth dinonaktifkan. Minta admin membuat akun local untuk Anda."
    );
  }

  const supabase = await createSupabaseServerClient();
  const requestHeaders = await headers();
  const origin =
    requestHeaders.get("origin") ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
      data: {
        full_name: parsed.data.fullName,
        username: parsed.data.username,
      },
    },
  });

  if (error || !data.user) {
    return toErrorState(error?.message ?? "Registrasi gagal. Silakan coba lagi.");
  }

  let syncedUser;

  try {
    syncedUser = await upsertLocalUserFromAuthUser(data.user);
  } catch (error) {
    return toErrorState(error instanceof Error ? error.message : "Sinkronisasi user Supabase gagal.");
  }

  if (data.session) {
    await setBusetSession(syncedUser.id, "supabase");
    redirect("/dashboard");
  }

  return {
    status: "success",
    message:
      "Akun berhasil dibuat. Jika project Supabase Anda mengaktifkan email confirmation, cek inbox Anda untuk melanjutkan login.",
  };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName())?.value;

  if (token) {
    await invalidateBusetSession(token);
  }

  cookieStore.set(createExpiredSessionCookie());

  if (hasSupabaseAuthEnv()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  redirect("/login");
}
