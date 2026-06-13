"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  assignServiceAccountPolicySchema,
  createServiceAccountSchema,
  unassignServiceAccountPolicySchema,
  updateServiceAccountSchema,
} from "@/lib/identity/validators";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildServiceAccountResource } from "@/lib/permissions/resource";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  assignPolicyToServiceAccountService,
  createServiceAccountService,
  deleteServiceAccountService,
  unassignPolicyFromServiceAccountService,
  updateServiceAccountService,
} from "@/services/service-account-service";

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

export async function createServiceAccountAction(formData: FormData) {
  const parsed = createServiceAccountSchema.safeParse({
    name: getString(formData, "name"),
    description: getString(formData, "description"),
    isActive: getString(formData, "isActive"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        error: parsed.error.issues[0]?.message ?? "Input service account tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.create,
      resource: GLOBAL_RESOURCE,
    });
    await createServiceAccountService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        error: error instanceof Error ? error.message : "Service account gagal dibuat.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/service-accounts", {
      message: "Service account berhasil dibuat.",
    })
  );
}

export async function updateServiceAccountAction(formData: FormData) {
  const parsed = updateServiceAccountSchema.safeParse({
    id: getString(formData, "id"),
    name: getString(formData, "name"),
    description: getString(formData, "description"),
    isActive: getString(formData, "isActive"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        edit: getString(formData, "id"),
        error: parsed.error.issues[0]?.message ?? "Input update service account tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.update,
      resource: buildServiceAccountResource(parsed.data.id),
    });
    await updateServiceAccountService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        edit: parsed.data.id,
        error: error instanceof Error ? error.message : "Service account gagal diperbarui.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/service-accounts", {
      message: "Service account berhasil diperbarui.",
    })
  );
}

export async function deleteServiceAccountAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.delete,
      resource: buildServiceAccountResource(id),
    });
    await deleteServiceAccountService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        error: error instanceof Error ? error.message : "Service account gagal dihapus.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/service-accounts", {
      message: "Service account berhasil dihapus.",
    })
  );
}

export async function assignServiceAccountPolicyAction(formData: FormData) {
  const parsed = assignServiceAccountPolicySchema.safeParse({
    serviceAccountId: getString(formData, "serviceAccountId"),
    policyId: getString(formData, "policyId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        serviceAccount: getString(formData, "serviceAccountId"),
        error:
          parsed.error.issues[0]?.message ?? "Assignment policy service account tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.update,
      resource: buildServiceAccountResource(parsed.data.serviceAccountId),
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    await assignPolicyToServiceAccountService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        serviceAccount: parsed.data.serviceAccountId,
        error:
          error instanceof Error
            ? error.message
            : "Policy gagal dipasang ke service account.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/service-accounts", {
      serviceAccount: parsed.data.serviceAccountId,
      message: "Policy berhasil dipasang ke service account.",
    })
  );
}

export async function unassignServiceAccountPolicyAction(formData: FormData) {
  const parsed = unassignServiceAccountPolicySchema.safeParse({
    assignmentId: getString(formData, "assignmentId"),
    serviceAccountId: getString(formData, "serviceAccountId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        serviceAccount: getString(formData, "serviceAccountId"),
        error:
          parsed.error.issues[0]?.message ??
          "Pelepasan assignment policy service account tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.update,
      resource: buildServiceAccountResource(parsed.data.serviceAccountId),
    });
    await unassignPolicyFromServiceAccountService(actor, parsed.data.assignmentId);
  } catch (error) {
    redirect(
      buildRedirect("/settings/service-accounts", {
        serviceAccount: parsed.data.serviceAccountId,
        error:
          error instanceof Error
            ? error.message
            : "Policy gagal dilepas dari service account.",
      })
    );
  }

  revalidateIdentityScreens();
  redirect(
    buildRedirect("/settings/service-accounts", {
      serviceAccount: parsed.data.serviceAccountId,
      message: "Policy berhasil dilepas dari service account.",
    })
  );
}
