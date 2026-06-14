"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { verifySecretKey } from "@/lib/auth/api-key";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  GENERATED_API_KEY_COOKIE,
  GENERATED_PRESIGNED_URL_COOKIE,
} from "@/lib/identity/constants";
import {
  createApiKeySchema,
  deleteApiKeySchema,
  generatePresignedUrlSchema,
  updateApiKeyStatusSchema,
} from "@/lib/identity/validators";
import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildApiKeyResource, buildServiceAccountResource } from "@/lib/permissions/resource";
import { getS3Region } from "@/lib/s3/env";
import { buildPresignedObjectUrl } from "@/lib/s3/presigned-url";
import { getApiKeyById } from "@/repositories/api-key-repository";
import { getBucketByName } from "@/repositories/bucket-repository";
import { getTelegramStorageWithBotById } from "@/repositories/telegram-storage-repository";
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

async function clearCookie(name: string) {
  const cookieStore = await cookies();

  cookieStore.set(name, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/settings/api-keys",
    maxAge: 0,
  });
}

async function resolveAppOrigin() {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");

  if (origin) {
    return origin;
  }

  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const host = forwardedHost ?? requestHeaders.get("host");

  if (host) {
    const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
    return `${protocol}://${host}`;
  }

  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function clearGeneratedApiKeyCredentialAction() {
  await clearCookie(GENERATED_API_KEY_COOKIE);
}

export async function clearGeneratedPresignedUrlAction() {
  await clearCookie(GENERATED_PRESIGNED_URL_COOKIE);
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

export async function generatePresignedUrlAction(formData: FormData) {
  const parsed = generatePresignedUrlSchema.safeParse({
    apiKeyId: getString(formData, "apiKeyId"),
    secretKey: getString(formData, "secretKey"),
    method: getString(formData, "method"),
    bucket: getString(formData, "bucket"),
    objectKey: getString(formData, "objectKey"),
    expiresIn: getString(formData, "expiresIn"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/api-keys", {
        dialog: "generate-presigned",
        error: parsed.error.issues[0]?.message ?? "Input presigned URL tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.apiKey.list,
      resource: "*",
    });

    const apiKey = await getApiKeyById(parsed.data.apiKeyId);

    if (!apiKey) {
      throw new Error("API key tidak ditemukan.");
    }

    if (!apiKey.isActive) {
      throw new Error("API key harus aktif sebelum digunakan untuk generate presigned URL.");
    }

    if (!verifySecretKey(parsed.data.secretKey, apiKey.secretKeyHash)) {
      throw new Error("Secret key tidak cocok dengan API key yang dipilih.");
    }

    const bucket = await getBucketByName(parsed.data.bucket);

    if (!bucket) {
      throw new Error("Bucket tidak ditemukan.");
    }

    if (parsed.data.method === "PUT") {
      if (!bucket.defaultStorageId) {
        throw new Error("Bucket belum memiliki default storage untuk upload object.");
      }

      const storage = await getTelegramStorageWithBotById(bucket.defaultStorageId);

      if (!storage || storage.status !== "verified") {
        throw new Error("Default storage bucket harus berstatus verified untuk upload object.");
      }
    }

    const result = buildPresignedObjectUrl({
      method: parsed.data.method,
      baseUrl: await resolveAppOrigin(),
      bucket: parsed.data.bucket,
      objectKey: parsed.data.objectKey,
      accessKey: apiKey.accessKey,
      secretKey: parsed.data.secretKey,
      region: getS3Region(),
      expiresInSeconds: parsed.data.expiresIn,
    });

    const curlCommand =
      parsed.data.method === "PUT"
        ? `curl -X PUT --data-binary "@sample-file.bin" "${result.url}"`
        : `curl "${result.url}" -o downloaded-file.bin`;

    const cookieStore = await cookies();

    cookieStore.set(
      GENERATED_PRESIGNED_URL_COOKIE,
      JSON.stringify({
        apiKeyId: apiKey.id,
        accessKey: apiKey.accessKey,
        method: parsed.data.method,
        bucket: parsed.data.bucket,
        objectKey: parsed.data.objectKey,
        expiresIn: parsed.data.expiresIn,
        expiresAt: result.expiresAt.toISOString(),
        url: result.url,
        curlCommand,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/settings/api-keys",
        maxAge: Math.min(parsed.data.expiresIn, 300),
      }
    );
  } catch (error) {
    redirect(
      buildRedirect("/settings/api-keys", {
        dialog: "generate-presigned",
        error: error instanceof Error ? error.message : "Presigned URL gagal dibuat.",
      })
    );
  }

  redirect(
    buildRedirect("/settings/api-keys", {
      dialog: "generate-presigned",
      message: "Presigned URL berhasil dibuat.",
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
