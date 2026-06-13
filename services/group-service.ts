import {
  addGroupMember,
  createGroup,
  deleteGroup,
  getGroupById,
  getGroupByName,
  getGroupMemberById,
  getGroupMembership,
  listGroupMembers,
  listGroups,
  removeGroupMember,
  updateGroup,
} from "@/repositories/group-repository";
import { getPolicyById } from "@/repositories/policy-repository";
import { getUserById } from "@/repositories/user-repository";
import {
  assignPolicyToGroup,
  getGroupPolicyAssignment,
  listGroupPolicyAssignments,
  unassignPolicyFromGroup,
} from "@/repositories/permission-repository";
import { writeAuditLog } from "@/services/audit-log-service";

type Actor = {
  id: string;
  actorType?: string;
};

export async function listGroupsService() {
  return listGroups();
}

export async function listGroupMembersService(groupId: string) {
  return listGroupMembers(groupId);
}

export async function listGroupPoliciesService(groupId: string) {
  return listGroupPolicyAssignments(groupId);
}

export async function createGroupService(
  actor: Actor,
  input: {
    name: string;
    description?: string;
  }
) {
  const existing = await getGroupByName(input.name);

  if (existing) {
    throw new Error("Nama group sudah digunakan.");
  }

  const group = await createGroup({
    name: input.name,
    description: input.description || null,
  });

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.create",
    resourceType: "group",
    resourceId: group.id,
    metadata: {
      name: group.name,
    },
  });

  return group;
}

export async function updateGroupService(
  actor: Actor,
  input: {
    id: string;
    name: string;
    description?: string;
  }
) {
  const existingGroup = await getGroupById(input.id);

  if (!existingGroup) {
    throw new Error("Group tidak ditemukan.");
  }

  const duplicated = await getGroupByName(input.name);

  if (duplicated && duplicated.id !== input.id) {
    throw new Error("Nama group sudah digunakan.");
  }

  const updated = await updateGroup(input.id, {
    name: input.name,
    description: input.description || null,
  });

  if (!updated) {
    throw new Error("Group gagal diperbarui.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.update",
    resourceType: "group",
    resourceId: updated.id,
    metadata: {
      previousName: existingGroup.name,
      currentName: updated.name,
    },
  });

  return updated;
}

export async function deleteGroupService(actor: Actor, id: string) {
  const group = await getGroupById(id);

  if (!group) {
    throw new Error("Group tidak ditemukan.");
  }

  const deleted = await deleteGroup(id);

  if (!deleted) {
    throw new Error("Group gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.delete",
    resourceType: "group",
    resourceId: deleted.id,
    metadata: {
      name: deleted.name,
    },
  });

  return deleted;
}

export async function addGroupMemberService(
  actor: Actor,
  input: {
    groupId: string;
    userId: string;
  }
) {
  const [group, user, existing] = await Promise.all([
    getGroupById(input.groupId),
    getUserById(input.userId),
    getGroupMembership(input.groupId, input.userId),
  ]);

  if (!group) {
    throw new Error("Group tidak ditemukan.");
  }

  if (!user) {
    throw new Error("User tidak ditemukan.");
  }

  if (existing) {
    throw new Error("User sudah menjadi member group ini.");
  }

  const membership = await addGroupMember(input);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.member.add",
    resourceType: "group",
    resourceId: group.id,
    metadata: {
      groupName: group.name,
      userId: user.id,
      email: user.email,
    },
  });

  return membership;
}

export async function removeGroupMemberService(actor: Actor, membershipId: string) {
  const membership = await getGroupMemberById(membershipId);

  if (!membership) {
    throw new Error("Membership group tidak ditemukan.");
  }

  const removed = await removeGroupMember(membershipId);

  if (!removed) {
    throw new Error("Membership group gagal dihapus.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.member.remove",
    resourceType: "group",
    resourceId: removed.groupId,
    metadata: {
      userId: removed.userId,
    },
  });

  return removed;
}

export async function assignPolicyToGroupService(
  actor: Actor,
  input: {
    groupId: string;
    policyId: string;
  }
) {
  const [group, policy, existing] = await Promise.all([
    getGroupById(input.groupId),
    getPolicyById(input.policyId),
    getGroupPolicyAssignment(input.groupId, input.policyId),
  ]);

  if (!group) {
    throw new Error("Group tidak ditemukan.");
  }

  if (!policy) {
    throw new Error("Policy tidak ditemukan.");
  }

  if (existing) {
    throw new Error("Policy sudah terpasang pada group ini.");
  }

  const assignment = await assignPolicyToGroup(input);

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.policy.assign",
    resourceType: "group",
    resourceId: group.id,
    metadata: {
      groupName: group.name,
      policyId: policy.id,
      policyName: policy.name,
    },
  });

  return assignment;
}

export async function unassignPolicyFromGroupService(actor: Actor, assignmentId: string) {
  const assignment = await unassignPolicyFromGroup(assignmentId);

  if (!assignment) {
    throw new Error("Assignment policy group tidak ditemukan.");
  }

  await writeAuditLog({
    actorId: actor.id,
    actorType: actor.actorType,
    action: "group.policy.unassign",
    resourceType: "group",
    resourceId: assignment.groupId,
    metadata: {
      policyId: assignment.policyId,
    },
  });

  return assignment;
}
