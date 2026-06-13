import { FlashToast } from "@/components/flash-toast";
import type { GroupsDialogType } from "@/features/groups/components/groups-dialog-state";
import { GroupsTable } from "@/features/groups/components/groups-table";

type GroupRow = {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
};

type EditableGroup = {
  id: string;
  name: string;
  description: string | null;
};

type SelectedGroup = {
  id: string;
  name: string;
};

type UserOption = {
  id: string;
  email: string;
  username: string;
};

type GroupMember = {
  id: string;
  userId: string;
  email: string;
  username: string;
  fullName: string | null;
  isActive: boolean;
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

export function GroupsPage({
  groups,
  activeDialog,
  editingGroup,
  selectedGroup,
  users,
  members,
  policies,
  assignments,
  message,
  error,
  pageError,
}: Readonly<{
  groups: GroupRow[];
  activeDialog?: GroupsDialogType;
  editingGroup?: EditableGroup;
  selectedGroup?: SelectedGroup;
  users: UserOption[];
  members: GroupMember[];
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

      <GroupsTable
        groups={groups}
        activeDialog={activeDialog}
        editingGroup={editingGroup}
        selectedGroup={selectedGroup}
        users={users}
        members={members}
        policies={policies}
        assignments={assignments}
      />
    </div>
  );
}
