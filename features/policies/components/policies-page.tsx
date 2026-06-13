import { FlashToast } from "@/components/flash-toast";
import { PoliciesTable } from "@/features/policies/components/policies-table";
import type { PoliciesDialogType } from "@/features/policies/components/policies-dialog-state";

type PolicyRow = {
  id: string;
  name: string;
  description: string | null;
  statementCount: number;
  createdAt: Date;
};

type EditablePolicy = {
  id: string;
  name: string;
  description: string | null;
  documentText: string;
};

export function PoliciesPage({
  policies,
  activeDialog,
  editingPolicy,
  message,
  error,
  pageError,
}: Readonly<{
  policies: PolicyRow[];
  activeDialog?: PoliciesDialogType;
  editingPolicy?: EditablePolicy;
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

      <PoliciesTable
        policies={policies}
        activeDialog={activeDialog}
        editingPolicy={editingPolicy}
      />
    </div>
  );
}
