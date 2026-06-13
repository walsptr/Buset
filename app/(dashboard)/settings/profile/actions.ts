"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  changeCurrentPasswordSchema,
  updateCurrentProfileSchema,
} from "@/lib/identity/validators";
import {
  changeCurrentUserPasswordService,
  updateCurrentUserProfileService,
} from "@/services/user-service";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function buildRedirect(path: string, params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      searchParams.set(key, value);
    }
  }

  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

async function requireActor() {
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    throw new Error("Sesi user tidak ditemukan.");
  }

  return actor;
}

function revalidateProfileScreens() {
  revalidatePath("/settings/profile");
}

export async function updateCurrentProfileAction(formData: FormData) {
  const parsed = updateCurrentProfileSchema.safeParse({
    fullName: getString(formData, "fullName"),
    username: getString(formData, "username"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/profile", {
        error: parsed.error.issues[0]?.message ?? "Data profile tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await updateCurrentUserProfileService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/profile", {
        error: error instanceof Error ? error.message : "Profile gagal diperbarui.",
      })
    );
  }

  revalidateProfileScreens();
  redirect(
    buildRedirect("/settings/profile", {
      message: "Profile berhasil diperbarui.",
    })
  );
}

export async function changeCurrentPasswordAction(formData: FormData) {
  const parsed = changeCurrentPasswordSchema.safeParse({
    currentPassword: getString(formData, "currentPassword"),
    newPassword: getString(formData, "newPassword"),
    confirmPassword: getString(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/profile", {
        error: parsed.error.issues[0]?.message ?? "Password baru tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await changeCurrentUserPasswordService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/profile", {
        error: error instanceof Error ? error.message : "Password gagal diperbarui.",
      })
    );
  }

  revalidateProfileScreens();
  redirect(
    buildRedirect("/settings/profile", {
      message: "Password berhasil diperbarui.",
    })
  );
}
