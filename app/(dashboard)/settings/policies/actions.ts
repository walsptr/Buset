"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  createPolicySchema,
  deletePolicySchema,
  updatePolicySchema,
} from "@/lib/identity/validators";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildPolicyResource } from "@/lib/permissions/resource";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  createPolicyService,
  deletePolicyService,
  updatePolicyService,
} from "@/services/policy-service";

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

function revalidatePolicyScreens() {
  revalidatePath("/settings/policies");
  revalidatePath("/settings/users");
  revalidatePath("/settings/groups");
  revalidatePath("/settings/service-accounts");
}

export async function createPolicyAction(formData: FormData) {
  const parsed = createPolicySchema.safeParse({
    name: getString(formData, "name"),
    description: getString(formData, "description"),
    document: getString(formData, "document"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/policies", {
        error: parsed.error.issues[0]?.message ?? "Input policy tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.create,
      resource: GLOBAL_RESOURCE,
    });
    await createPolicyService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/policies", {
        error: error instanceof Error ? error.message : "Policy gagal dibuat.",
      })
    );
  }

  revalidatePolicyScreens();
  redirect(buildRedirect("/settings/policies", { message: "Policy berhasil dibuat." }));
}

export async function updatePolicyAction(formData: FormData) {
  const parsed = updatePolicySchema.safeParse({
    id: getString(formData, "id"),
    name: getString(formData, "name"),
    description: getString(formData, "description"),
    document: getString(formData, "document"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/policies", {
        edit: getString(formData, "id"),
        error: parsed.error.issues[0]?.message ?? "Input update policy tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.update,
      resource: buildPolicyResource(parsed.data.id),
    });
    await updatePolicyService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/policies", {
        edit: parsed.data.id,
        error: error instanceof Error ? error.message : "Policy gagal diperbarui.",
      })
    );
  }

  revalidatePolicyScreens();
  redirect(buildRedirect("/settings/policies", { message: "Policy berhasil diperbarui." }));
}

export async function deletePolicyAction(formData: FormData) {
  const parsed = deletePolicySchema.safeParse({
    id: getString(formData, "id"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/policies", {
        error: parsed.error.issues[0]?.message ?? "Policy tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.delete,
      resource: buildPolicyResource(parsed.data.id),
    });
    await deletePolicyService(actor, parsed.data.id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/policies", {
        error: error instanceof Error ? error.message : "Policy gagal dihapus.",
      })
    );
  }

  revalidatePolicyScreens();
  redirect(buildRedirect("/settings/policies", { message: "Policy berhasil dihapus." }));
}
