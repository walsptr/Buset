import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { assertDashboardPermission } from "@/services/authorization-service";
import { UsersPage } from "@/features/users/components/users-page";
import { isUsersDialogType } from "@/features/users/components/users-dialog-state";
import { listPolicies } from "@/repositories/policy-repository";
import { listUserPolicyAssignments } from "@/repositories/permission-repository";
import { listUsers } from "@/repositories/user-repository";

type SearchParams = Promise<{
  user?: string;
  dialog?: string;
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function UsersSettingsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const selectedUserId = getQueryValue(params?.user);
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isUsersDialogType(rawDialog) ? rawDialog : undefined;
  const message = getQueryValue(params?.message);
  const incomingError = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return (
      <UsersPage
        currentUserId=""
        users={[]}
        policies={[]}
        assignments={[]}
        activeDialog={activeDialog}
        pageError="Sesi user tidak ditemukan."
      />
    );
  }

  let users: Awaited<ReturnType<typeof listUsers>> = [];
  let policies: Awaited<ReturnType<typeof listPolicies>> = [];
  let assignments: Awaited<ReturnType<typeof listUserPolicyAssignments>> = [];
  let selectedUser: (typeof users)[number] | null = null;
  let assignmentCountByUserId = new Map<string, number>();
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.user.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    [users, policies] = await Promise.all([listUsers(), listPolicies()]);
    const assignmentCounts = await Promise.all(
      users.map(async (user) => ({
        userId: user.id,
        count: (await listUserPolicyAssignments(user.id)).length,
      }))
    );
    assignmentCountByUserId = new Map(
      assignmentCounts.map((item) => [item.userId, item.count])
    );
    selectedUser = selectedUserId
      ? users.find((user) => user.id === selectedUserId) ?? null
      : null;
    assignments = selectedUser && activeDialog === "assign-policy"
      ? await listUserPolicyAssignments(selectedUser.id)
      : [];
  } catch (error) {
    users = [];
    policies = [];
    assignments = [];
    selectedUser = null;
    assignmentCountByUserId = new Map();
    pageError = error instanceof Error ? error.message : "Akses ke halaman users ditolak.";
  }

  return (
    <UsersPage
      currentUserId={actor.id}
      users={users.map((user) => ({
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        authProvider: user.authProvider,
        isActive: user.isActive,
        directPolicyCount: assignmentCountByUserId.get(user.id) ?? 0,
        createdAt: user.createdAt,
      }))}
      selectedUser={
        selectedUser
          ? {
              id: selectedUser.id,
              email: selectedUser.email,
              username: selectedUser.username,
              authProvider: selectedUser.authProvider,
            }
          : undefined
      }
      policies={policies.map((policy) => ({ id: policy.id, name: policy.name }))}
      assignments={assignments.map((assignment) => ({
        id: assignment.id,
        policyId: assignment.policyId,
        policyName: assignment.policyName,
      }))}
      message={message}
      error={incomingError}
      activeDialog={activeDialog}
      pageError={
        selectedUserId && activeDialog !== "create" && !selectedUser
          ? "User yang dipilih tidak ditemukan."
          : pageError
      }
    />
  );
}
