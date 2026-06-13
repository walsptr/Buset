import { FlashToast } from "@/components/flash-toast";
import type { ServiceAccountsDialogType } from "@/features/service-accounts/components/service-accounts-dialog-state";
import { ServiceAccountsTable } from "@/features/service-accounts/components/service-accounts-table";

type ServiceAccountRow = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
};

type EditableServiceAccount = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
};

type SelectedServiceAccount = {
  id: string;
  name: string;
};

type PolicyOption = {
  id: string;
  name: string;
};

type PolicyAssignment = {
  id: string;
  policyId: string;
  policyName: string;
};

export function ServiceAccountsPage({
  serviceAccounts,
  activeDialog,
  editingServiceAccount,
  selectedServiceAccount,
  policies,
  assignments,
  message,
  error,
  pageError,
}: Readonly<{
  serviceAccounts: ServiceAccountRow[];
  activeDialog?: ServiceAccountsDialogType;
  editingServiceAccount?: EditableServiceAccount;
  selectedServiceAccount?: SelectedServiceAccount;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
  message?: string;
  error?: string;
  pageError?: string;
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <FlashToast message={message} error={error} />
      {pageError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      ) : null}

      <ServiceAccountsTable
        serviceAccounts={serviceAccounts}
        activeDialog={activeDialog}
        editingServiceAccount={editingServiceAccount}
        selectedServiceAccount={selectedServiceAccount}
        policies={policies}
        assignments={assignments}
      />
    </div>
  );
}
