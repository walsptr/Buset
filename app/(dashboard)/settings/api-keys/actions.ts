"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GENERATED_API_KEY_COOKIE } from "@/lib/identity/constants";
import {
  createApiKeySchema,
  deleteApiKeySchema,
  updateApiKeyStatusSchema,
} from "@/lib/identity/validators";
import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildApiKeyResource, buildServiceAccountResource } from "@/lib/permissions/resource";
import { getApiKeyById } from "@/repositories/api-key-repository";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  createApiKeyService,
  deleteApiKeyService,
  updateApiKeyStatusService,
} from "@/services/api-key-service";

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

function revalidateIdentityScreens() {
  revalidatePath("/settings/service-accounts");
  revalidatePath("/settings/api-keys");
}

export async function clearGeneratedApiKeyCredentialAction() {
  const cookieStore = await cookies();

  cookieStore.set(GENERATED_API_KEY_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/settings/api-keys",
    maxAge: 0,
  });
}

export async function createApiKeyAction(formData: FormData) {
  const parsed = createApiKeySchema.safeParse({
    serviceAccountId: getString(formData, "serviceAccountId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/api-keys", {
        error: parsed.error.issues[0]?.message ?? "Input API key tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.apiKey.create,
      resource: buildServiceAccountResource(parsed.data.serviceAccountId),
    });
    const result = await createApiKeyService(actor, parsed.data.serviceAccountId);
    const cookieStore = await cookies();

    cookieStore.set(
      GENERATED_API_KEY_COOKIE,
      JSON.stringify({
        accessKey: result.apiKey.accessKey,
        secretKey: result.secretKey,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/settings/api-keys",
        maxAge: 60,
      }
    );
  } catch (error) {
    redirect(
      buildRedirect("/settings/api-keys", {
        error: error instanceof Error ? error.message : "API key gagal dibuat.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/api-keys", {
      message: "API key berhasil dibuat.",
    })
  );
}

export async function updateApiKeyStatusAction(formData: FormData) {
  const parsed = updateApiKeyStatusSchema.safeParse({
    id: getString(formData, "id"),
    isActive: getString(formData, "isActive"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/api-keys", {
        error: parsed.error.issues[0]?.message ?? "Status API key tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    const apiKey = await getApiKeyById(parsed.data.id);

    if (!apiKey) {
      throw new Error("API key tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.apiKey.update,
      resource: buildApiKeyResource(apiKey.id),
    });
    await updateApiKeyStatusService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/api-keys", {
        error: error instanceof Error ? error.message : "Status API key gagal diperbarui.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/api-keys", {
      message: parsed.data.isActive
        ? "API key berhasil diaktifkan."
        : "API key berhasil dinonaktifkan.",
    })
  );
}

export async function deleteApiKeyAction(formData: FormData) {
  const parsed = deleteApiKeySchema.safeParse({
    id: getString(formData, "id"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/api-keys", {
        error: parsed.error.issues[0]?.message ?? "API key tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    const apiKey = await getApiKeyById(parsed.data.id);

    if (!apiKey) {
      throw new Error("API key tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.apiKey.delete,
      resource: buildApiKeyResource(apiKey.id),
    });
    await deleteApiKeyService(actor, parsed.data.id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/api-keys", {
        error: error instanceof Error ? error.message : "API key gagal dihapus.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/api-keys", {
      message: "API key berhasil dihapus.",
    })
  );
}
