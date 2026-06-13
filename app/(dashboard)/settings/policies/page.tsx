import { getCurrentDashboardUser } from "@/lib/auth/session";
import { PoliciesPage } from "@/features/policies/components/policies-page";
import { isPoliciesDialogType } from "@/features/policies/components/policies-dialog-state";
import { normalizePolicyDocument } from "@/lib/permissions/evaluator";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { assertDashboardPermission } from "@/services/authorization-service";
import { getPolicyById, listPolicies } from "@/repositories/policy-repository";

type SearchParams = Promise<{
  dialog?: string;
  id?: string;
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function PoliciesSettingsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isPoliciesDialogType(rawDialog) ? rawDialog : undefined;
  const editId = activeDialog === "edit" ? getQueryValue(params?.id) : undefined;
  const message = getQueryValue(params?.message);
  const incomingError = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return <PoliciesPage policies={[]} pageError="Sesi user tidak ditemukan." />;
  }

  let policies: Awaited<ReturnType<typeof listPolicies>> = [];
  let editingPolicy: Awaited<ReturnType<typeof getPolicyById>> | null = null;
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.policy.list,
      resource: GLOBAL_RESOURCE,
    });
    [policies, editingPolicy] = await Promise.all([
      listPolicies(),
      editId ? getPolicyById(editId) : Promise.resolve(null),
    ]);
  } catch (error) {
    policies = [];
    editingPolicy = null;
    pageError = error instanceof Error ? error.message : "Akses ke halaman policies ditolak.";
  }

  return (
    <PoliciesPage
      policies={policies.map((policy) => ({
        id: policy.id,
        name: policy.name,
        description: policy.description,
        statementCount: normalizePolicyDocument(policy.document).statements.length,
        createdAt: policy.createdAt,
      }))}
      editingPolicy={
        editingPolicy
          ? {
              id: editingPolicy.id,
              name: editingPolicy.name,
              description: editingPolicy.description,
              documentText: JSON.stringify(editingPolicy.document, null, 2),
            }
          : undefined
      }
      activeDialog={activeDialog}
      message={message}
      error={incomingError}
      pageError={editId && !editingPolicy ? "Policy yang ingin diedit tidak ditemukan." : pageError}
    />
  );
}
