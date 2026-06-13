"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildStorageResource } from "@/lib/permissions/resource";
import { createStorageSchema, updateStorageSchema } from "@/lib/telegram/validators";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  createStorageService,
  deleteStorageService,
  updateStorageService,
  verifyStorageService,
} from "@/services/telegram-storage-service";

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

function revalidateStorageScreens() {
  revalidatePath("/settings/storages");
  revalidatePath("/settings/bots");
}

export async function createStorageAction(formData: FormData) {
  const parsed = createStorageSchema.safeParse({
    name: getString(formData, "name"),
    botId: getString(formData, "botId"),
    chatId: getString(formData, "chatId"),
    type: getString(formData, "type"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/storages", {
        error: parsed.error.issues[0]?.message ?? "Input storage tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.storage.create,
      resource: GLOBAL_RESOURCE,
    });
    await createStorageService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/storages", {
        error: error instanceof Error ? error.message : "Storage gagal dibuat.",
      })
    );
  }

  revalidateStorageScreens();
  redirect(buildRedirect("/settings/storages", { message: "Storage berhasil dibuat." }));
}

export async function updateStorageAction(formData: FormData) {
  const parsed = updateStorageSchema.safeParse({
    id: getString(formData, "id"),
    name: getString(formData, "name"),
    botId: getString(formData, "botId"),
    chatId: getString(formData, "chatId"),
    type: getString(formData, "type"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/storages", {
        edit: getString(formData, "id"),
        error: parsed.error.issues[0]?.message ?? "Input update storage tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.storage.update,
      resource: buildStorageResource(parsed.data.id),
    });
    await updateStorageService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/storages", {
        edit: parsed.data.id,
        error: error instanceof Error ? error.message : "Storage gagal diperbarui.",
      })
    );
  }

  revalidateStorageScreens();
  redirect(buildRedirect("/settings/storages", { message: "Storage berhasil diperbarui." }));
}

export async function verifyStorageAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.storage.verify,
      resource: buildStorageResource(id),
    });
    await verifyStorageService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/storages", {
        error: error instanceof Error ? error.message : "Verifikasi storage gagal.",
      })
    );
  }

  revalidateStorageScreens();
  redirect(buildRedirect("/settings/storages", { message: "Storage berhasil diverifikasi." }));
}

export async function deleteStorageAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.storage.delete,
      resource: buildStorageResource(id),
    });
    await deleteStorageService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/storages", {
        error: error instanceof Error ? error.message : "Storage gagal dihapus.",
      })
    );
  }

  revalidateStorageScreens();
  redirect(buildRedirect("/settings/storages", { message: "Storage berhasil dihapus." }));
}
