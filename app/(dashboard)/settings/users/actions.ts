"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  createLocalUserSchema,
  assignUserPolicySchema,
  deleteUserSchema,
  resetLocalUserPasswordSchema,
  unassignUserPolicySchema,
  updateUserStatusSchema,
} from "@/lib/identity/validators";
import { PERMISSION_ACTIONS, GLOBAL_RESOURCE } from "@/lib/permissions/constants";
import { buildUserResource } from "@/lib/permissions/resource";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  assignPolicyToUserService,
  createLocalUserService,
  deleteLocalUserService,
  resetLocalUserPasswordService,
  unassignPolicyFromUserService,
  updateUserStatusService,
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

function revalidateUserScreens() {
  revalidatePath("/settings/users");
}

export async function updateUserStatusAction(formData: FormData) {
  const parsed = updateUserStatusSchema.safeParse({
    id: getString(formData, "id"),
    isActive: getString(formData, "isActive"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/users", {
        error: parsed.error.issues[0]?.message ?? "Status user tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.update,
      resource: buildUserResource(parsed.data.id),
    });
    await updateUserStatusService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/users", {
        error: error instanceof Error ? error.message : "Status user gagal diperbarui.",
      })
    );
  }

  revalidateUserScreens();
  redirect(
    buildRedirect("/settings/users", {
      message: parsed.data.isActive
        ? "User berhasil diaktifkan."
        : "User berhasil dinonaktifkan.",
    })
  );
}

export async function createLocalUserAction(formData: FormData) {
  const parsed = createLocalUserSchema.safeParse({
    email: getString(formData, "email"),
    username: getString(formData, "username"),
    fullName: getString(formData, "fullName"),
    password: getString(formData, "password"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/users", {
        error: parsed.error.issues[0]?.message ?? "Data user local tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.create,
      resource: GLOBAL_RESOURCE,
    });
    await createLocalUserService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/users", {
        error: error instanceof Error ? error.message : "User local gagal dibuat.",
      })
    );
  }

  revalidateUserScreens();
  redirect(
    buildRedirect("/settings/users", {
      message: "User local berhasil dibuat.",
    })
  );
}

export async function deleteUserAction(formData: FormData) {
  const parsed = deleteUserSchema.safeParse({
    id: getString(formData, "id"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/users", {
        error: parsed.error.issues[0]?.message ?? "Delete user tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.delete,
      resource: buildUserResource(parsed.data.id),
    });
    await deleteLocalUserService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/users", {
        error: error instanceof Error ? error.message : "User local gagal dihapus.",
      })
    );
  }

  revalidateUserScreens();
  redirect(
    buildRedirect("/settings/users", {
      message: "User local berhasil dihapus.",
    })
  );
}

export async function assignUserPolicyAction(formData: FormData) {
  const parsed = assignUserPolicySchema.safeParse({
    userId: getString(formData, "userId"),
    policyId: getString(formData, "policyId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/users", {
        error: parsed.error.issues[0]?.message ?? "Assignment policy user tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.update,
      resource: buildUserResource(parsed.data.userId),
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    await assignPolicyToUserService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/users", {
        error: error instanceof Error ? error.message : "Policy gagal dipasang ke user.",
      })
    );
  }

  revalidateUserScreens();
  redirect(
    buildRedirect("/settings/users", {
      message: "Policy berhasil dipasang ke user.",
    })
  );
}

export async function unassignUserPolicyAction(formData: FormData) {
  const parsed = unassignUserPolicySchema.safeParse({
    assignmentId: getString(formData, "assignmentId"),
  });
  const userId = getString(formData, "userId");

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/users", {
        error:
          parsed.error.issues[0]?.message ?? "Pelepasan assignment policy user tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.update,
      resource: userId ? buildUserResource(userId) : GLOBAL_RESOURCE,
    });
    await unassignPolicyFromUserService(actor, parsed.data.assignmentId);
  } catch (error) {
    redirect(
      buildRedirect("/settings/users", {
        error: error instanceof Error ? error.message : "Policy gagal dilepas dari user.",
      })
    );
  }

  revalidateUserScreens();
  redirect(
    buildRedirect("/settings/users", {
      message: "Policy berhasil dilepas dari user.",
    })
  );
}

export async function resetLocalUserPasswordAction(formData: FormData) {
  const parsed = resetLocalUserPasswordSchema.safeParse({
    userId: getString(formData, "userId"),
    password: getString(formData, "password"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/users", {
        error: parsed.error.issues[0]?.message ?? "Password baru tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.update,
      resource: buildUserResource(parsed.data.userId),
    });
    await resetLocalUserPasswordService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/users", {
        error: error instanceof Error ? error.message : "Password user local gagal direset.",
      })
    );
  }

  revalidateUserScreens();
  redirect(
    buildRedirect("/settings/users", {
      message: "Password user local berhasil direset.",
    })
  );
}
