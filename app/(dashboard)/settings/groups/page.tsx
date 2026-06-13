import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GroupsPage } from "@/features/groups/components/groups-page";
import { isGroupsDialogType } from "@/features/groups/components/groups-dialog-state";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { assertDashboardPermission } from "@/services/authorization-service";
import { getGroupById, listGroupMembers, listGroups } from "@/repositories/group-repository";
import { listPolicies } from "@/repositories/policy-repository";
import { listGroupPolicyAssignments } from "@/repositories/permission-repository";
import { listUsers } from "@/repositories/user-repository";

type SearchParams = Promise<{
  dialog?: string;
  id?: string;
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function GroupsSettingsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isGroupsDialogType(rawDialog) ? rawDialog : undefined;
  const selectedId =
    activeDialog === "manage-members" || activeDialog === "manage-policies"
      ? getQueryValue(params?.id)
      : undefined;
  const editId = activeDialog === "edit" ? getQueryValue(params?.id) : undefined;
  const message = getQueryValue(params?.message);
  const incomingError = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return (
      <GroupsPage
        groups={[]}
        users={[]}
        members={[]}
        policies={[]}
        assignments={[]}
        pageError="Sesi user tidak ditemukan."
      />
    );
  }

  let groups: Awaited<ReturnType<typeof listGroups>> = [];
  let users: Awaited<ReturnType<typeof listUsers>> = [];
  let policies: Awaited<ReturnType<typeof listPolicies>> = [];
  let editingGroup: Awaited<ReturnType<typeof getGroupById>> | null = null;
  let selectedGroup: (typeof groups)[number] | null = null;
  let members: Awaited<ReturnType<typeof listGroupMembers>> = [];
  let assignments: Awaited<ReturnType<typeof listGroupPolicyAssignments>> = [];
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.group.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    [groups, users, policies, editingGroup] = await Promise.all([
      listGroups(),
      listUsers(),
      listPolicies(),
      editId ? getGroupById(editId) : Promise.resolve(null),
    ]);
    selectedGroup = selectedId ? groups.find((group) => group.id === selectedId) ?? null : null;
    [members, assignments] = selectedGroup
      ? await Promise.all([
          listGroupMembers(selectedGroup.id),
          listGroupPolicyAssignments(selectedGroup.id),
        ])
      : [[], []];
  } catch (error) {
    groups = [];
    users = [];
    policies = [];
    editingGroup = null;
    selectedGroup = null;
    members = [];
    assignments = [];
    pageError = error instanceof Error ? error.message : "Akses ke halaman groups ditolak.";
  }

  return (
    <GroupsPage
      groups={groups}
      activeDialog={activeDialog}
      editingGroup={
        editingGroup
          ? {
              id: editingGroup.id,
              name: editingGroup.name,
              description: editingGroup.description,
            }
          : undefined
      }
      selectedGroup={
        selectedGroup
          ? {
              id: selectedGroup.id,
              name: selectedGroup.name,
            }
          : undefined
      }
      users={users.map((user) => ({
        id: user.id,
        email: user.email,
        username: user.username,
      }))}
      members={members.map((member) => ({
        id: member.id,
        userId: member.userId,
        email: member.email,
        username: member.username,
        fullName: member.fullName,
        isActive: member.isActive,
      }))}
      policies={policies.map((policy) => ({
        id: policy.id,
        name: policy.name,
      }))}
      assignments={assignments.map((assignment) => ({
        id: assignment.id,
        policyId: assignment.policyId,
        policyName: assignment.policyName,
      }))}
      message={message}
      error={incomingError}
      pageError={
        editId && !editingGroup
          ? "Group yang ingin diedit tidak ditemukan."
          : selectedId && !selectedGroup
            ? "Group yang dipilih tidak ditemukan."
            : pageError
      }
    />
  );
}
