import { FlashToast } from "@/components/flash-toast";
import type { UsersDialogType } from "@/features/users/components/users-dialog-state";
import { UsersTable } from "@/features/users/components/users-table";

type UserRow = {
  id: string;
  email: string;
  username: string;
  fullName: string | null;
  authProvider: "local" | "supabase";
  isActive: boolean;
  directPolicyCount: number;
  createdAt: Date;
};

type SelectedUser = {
  id: string;
  email: string;
  username: string;
  authProvider: "local" | "supabase";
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

export function UsersPage({
  currentUserId,
  users,
  selectedUser,
  policies,
  assignments,
  activeDialog,
  message,
  error,
  pageError,
}: Readonly<{
  currentUserId: string;
  users: UserRow[];
  selectedUser?: SelectedUser;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
  activeDialog?: UsersDialogType;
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

      <UsersTable
        activeDialog={activeDialog}
        currentUserId={currentUserId}
        users={users}
        policies={policies}
        assignments={assignments}
        selectedUserDetails={selectedUser}
      />
    </div>
  );
}
