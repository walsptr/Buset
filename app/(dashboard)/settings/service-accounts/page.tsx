import { ServiceAccountsPage } from "@/features/service-accounts/components/service-accounts-page";
import { isServiceAccountsDialogType } from "@/features/service-accounts/components/service-accounts-dialog-state";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { assertDashboardPermission } from "@/services/authorization-service";
import { listPolicies } from "@/repositories/policy-repository";
import { listServiceAccountPolicyAssignments } from "@/repositories/permission-repository";
import {
  getServiceAccountById,
  listServiceAccounts,
} from "@/repositories/service-account-repository";

type SearchParams = Promise<{
  dialog?: string;
  id?: string;
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function ServiceAccountsSettingsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isServiceAccountsDialogType(rawDialog) ? rawDialog : undefined;
  const editId = activeDialog === "edit" ? getQueryValue(params?.id) : undefined;
  const selectedServiceAccountId = activeDialog === "manage-policies" ? getQueryValue(params?.id) : undefined;
  const message = getQueryValue(params?.message);
  const incomingError = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return (
      <ServiceAccountsPage
        serviceAccounts={[]}
        policies={[]}
        assignments={[]}
        pageError="Sesi user tidak ditemukan."
      />
    );
  }

  let serviceAccounts: Awaited<ReturnType<typeof listServiceAccounts>> = [];
  let editingServiceAccount: Awaited<ReturnType<typeof getServiceAccountById>> | null = null;
  let policies: Awaited<ReturnType<typeof listPolicies>> = [];
  let selectedServiceAccount: (typeof serviceAccounts)[number] | null = null;
  let assignments: Awaited<ReturnType<typeof listServiceAccountPolicyAssignments>> = [];
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    [serviceAccounts, editingServiceAccount, policies] = await Promise.all([
      listServiceAccounts(),
      editId ? getServiceAccountById(editId) : Promise.resolve(null),
      listPolicies(),
    ]);
    selectedServiceAccount = selectedServiceAccountId
      ? serviceAccounts.find((item) => item.id === selectedServiceAccountId) ?? null
      : null;
    assignments = selectedServiceAccount
      ? await listServiceAccountPolicyAssignments(selectedServiceAccount.id)
      : [];
  } catch (error) {
    serviceAccounts = [];
    editingServiceAccount = null;
    policies = [];
    selectedServiceAccount = null;
    assignments = [];
    pageError =
      error instanceof Error ? error.message : "Akses ke halaman service accounts ditolak.";
  }

  return (
    <ServiceAccountsPage
      serviceAccounts={serviceAccounts}
      activeDialog={activeDialog}
      editingServiceAccount={
        editingServiceAccount
          ? {
              id: editingServiceAccount.id,
              name: editingServiceAccount.name,
              description: editingServiceAccount.description,
              isActive: editingServiceAccount.isActive,
            }
          : undefined
      }
      selectedServiceAccount={
        selectedServiceAccount
          ? {
              id: selectedServiceAccount.id,
              name: selectedServiceAccount.name,
            }
          : undefined
      }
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
        editId && !editingServiceAccount
          ? "Service account yang ingin diedit tidak ditemukan."
          : selectedServiceAccountId && !selectedServiceAccount
            ? "Service account yang dipilih tidak ditemukan."
            : pageError
      }
    />
  );
}
