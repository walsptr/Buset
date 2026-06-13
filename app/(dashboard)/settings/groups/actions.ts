"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  addGroupMemberSchema,
  assignGroupPolicySchema,
  createGroupSchema,
  removeGroupMemberSchema,
  unassignGroupPolicySchema,
  updateGroupSchema,
} from "@/lib/identity/validators";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildGroupResource } from "@/lib/permissions/resource";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  addGroupMemberService,
  assignPolicyToGroupService,
  createGroupService,
  deleteGroupService,
  removeGroupMemberService,
  unassignPolicyFromGroupService,
  updateGroupService,
} from "@/services/group-service";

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

function revalidateGroupScreens() {
  revalidatePath("/settings/groups");
}

export async function createGroupAction(formData: FormData) {
  const parsed = createGroupSchema.safeParse({
    name: getString(formData, "name"),
    description: getString(formData, "description"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/groups", {
        error: parsed.error.issues[0]?.message ?? "Input group tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.create,
      resource: GLOBAL_RESOURCE,
    });
    await createGroupService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        error: error instanceof Error ? error.message : "Group gagal dibuat.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(buildRedirect("/settings/groups", { message: "Group berhasil dibuat." }));
}

export async function updateGroupAction(formData: FormData) {
  const parsed = updateGroupSchema.safeParse({
    id: getString(formData, "id"),
    name: getString(formData, "name"),
    description: getString(formData, "description"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/groups", {
        edit: getString(formData, "id"),
        error: parsed.error.issues[0]?.message ?? "Input update group tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.update,
      resource: buildGroupResource(parsed.data.id),
    });
    await updateGroupService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        edit: parsed.data.id,
        error: error instanceof Error ? error.message : "Group gagal diperbarui.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(buildRedirect("/settings/groups", { message: "Group berhasil diperbarui." }));
}

export async function deleteGroupAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.delete,
      resource: buildGroupResource(id),
    });
    await deleteGroupService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        error: error instanceof Error ? error.message : "Group gagal dihapus.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(buildRedirect("/settings/groups", { message: "Group berhasil dihapus." }));
}

export async function addGroupMemberAction(formData: FormData) {
  const parsed = addGroupMemberSchema.safeParse({
    groupId: getString(formData, "groupId"),
    userId: getString(formData, "userId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/groups", {
        group: getString(formData, "groupId"),
        error: parsed.error.issues[0]?.message ?? "Input member group tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.update,
      resource: buildGroupResource(parsed.data.groupId),
    });
    await addGroupMemberService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        group: parsed.data.groupId,
        error: error instanceof Error ? error.message : "Member group gagal ditambahkan.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(
    buildRedirect("/settings/groups", {
      group: parsed.data.groupId,
      message: "Member group berhasil ditambahkan.",
    })
  );
}

export async function removeGroupMemberAction(formData: FormData) {
  const parsed = removeGroupMemberSchema.safeParse({
    membershipId: getString(formData, "membershipId"),
    groupId: getString(formData, "groupId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/groups", {
        group: getString(formData, "groupId"),
        error: parsed.error.issues[0]?.message ?? "Input hapus member group tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.update,
      resource: buildGroupResource(parsed.data.groupId),
    });
    await removeGroupMemberService(actor, parsed.data.membershipId);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        group: parsed.data.groupId,
        error: error instanceof Error ? error.message : "Member group gagal dihapus.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(
    buildRedirect("/settings/groups", {
      group: parsed.data.groupId,
      message: "Member group berhasil dihapus.",
    })
  );
}

export async function assignGroupPolicyAction(formData: FormData) {
  const parsed = assignGroupPolicySchema.safeParse({
    groupId: getString(formData, "groupId"),
    policyId: getString(formData, "policyId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/groups", {
        group: getString(formData, "groupId"),
        error: parsed.error.issues[0]?.message ?? "Assignment policy group tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.update,
      resource: buildGroupResource(parsed.data.groupId),
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    await assignPolicyToGroupService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        group: parsed.data.groupId,
        error: error instanceof Error ? error.message : "Policy gagal dipasang ke group.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(
    buildRedirect("/settings/groups", {
      group: parsed.data.groupId,
      message: "Policy berhasil dipasang ke group.",
    })
  );
}

export async function unassignGroupPolicyAction(formData: FormData) {
  const parsed = unassignGroupPolicySchema.safeParse({
    assignmentId: getString(formData, "assignmentId"),
    groupId: getString(formData, "groupId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/settings/groups", {
        group: getString(formData, "groupId"),
        error:
          parsed.error.issues[0]?.message ?? "Pelepasan assignment policy group tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.update,
      resource: buildGroupResource(parsed.data.groupId),
    });
    await unassignPolicyFromGroupService(actor, parsed.data.assignmentId);
  } catch (error) {
    redirect(
      buildRedirect("/settings/groups", {
        group: parsed.data.groupId,
        error: error instanceof Error ? error.message : "Policy gagal dilepas dari group.",
      })
    );
  }

  revalidateGroupScreens();
  redirect(
    buildRedirect("/settings/groups", {
      group: parsed.data.groupId,
      message: "Policy berhasil dilepas dari group.",
    })
  );
}
