"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildBotResource } from "@/lib/permissions/resource";
import { createBotSchema, updateBotSchema } from "@/lib/telegram/validators";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  createBotService,
  deleteBotService,
  updateBotService,
  verifyBotService,
} from "@/services/telegram-bot-service";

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

function revalidateBotsScreens() {
  revalidatePath("/settings/bots");
  revalidatePath("/settings/storages");
}

export async function createBotAction(formData: FormData) {
  const parsed = createBotSchema.safeParse({
    name: getString(formData, "name"),
    token: getString(formData, "token"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/bots", {
        error: parsed.error.issues[0]?.message ?? "Input bot tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bot.create,
      resource: GLOBAL_RESOURCE,
    });
    await createBotService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/bots", {
        error: error instanceof Error ? error.message : "Bot gagal dibuat.",
      })
    );
  }

  revalidateBotsScreens();
  redirect(buildRedirect("/settings/bots", { message: "Bot berhasil dibuat." }));
}

export async function updateBotAction(formData: FormData) {
  const parsed = updateBotSchema.safeParse({
    id: getString(formData, "id"),
    name: getString(formData, "name"),
    token: getString(formData, "token"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/bots", {
        edit: getString(formData, "id"),
        error: parsed.error.issues[0]?.message ?? "Input update bot tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bot.update,
      resource: buildBotResource(parsed.data.id),
    });
    await updateBotService(actor, {
      id: parsed.data.id,
      name: parsed.data.name,
      token: parsed.data.token || undefined,
    });
  } catch (error) {
    redirect(
      buildRedirect("/settings/bots", {
        edit: parsed.data.id,
        error: error instanceof Error ? error.message : "Bot gagal diperbarui.",
      })
    );
  }

  revalidateBotsScreens();
  redirect(buildRedirect("/settings/bots", { message: "Bot berhasil diperbarui." }));
}

export async function verifyBotAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bot.verify,
      resource: buildBotResource(id),
    });
    await verifyBotService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/bots", {
        error: error instanceof Error ? error.message : "Verifikasi bot gagal.",
      })
    );
  }

  revalidateBotsScreens();
  redirect(buildRedirect("/settings/bots", { message: "Bot berhasil diverifikasi." }));
}

export async function deleteBotAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bot.delete,
      resource: buildBotResource(id),
    });
    await deleteBotService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/bots", {
        error: error instanceof Error ? error.message : "Bot gagal dihapus.",
      })
    );
  }

  revalidateBotsScreens();
  redirect(buildRedirect("/settings/bots", { message: "Bot berhasil dihapus." }));
}
