"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GroupForm } from "@/features/groups/components/group-form";
import { GroupMembersForm } from "@/features/groups/components/group-members-form";
import { GroupPolicyAssignmentForm } from "@/features/groups/components/group-policy-assignment-form";
import { buildGroupsDialogHref } from "@/features/groups/components/groups-dialog-state";

type EditableGroup = {
  id: string;
  name: string;
  description: string | null;
};

type GroupOption = {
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

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(
        buildGroupsDialogHref(pathname, new URLSearchParams(searchParams.toString())),
        { scroll: false }
      );
    }
  };
}

export function CreateGroupDialog({ open }: Readonly<{ open: boolean }>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah group baru</DialogTitle>
          <DialogDescription>
            Group IAM dipakai untuk menggabungkan user dan menyederhanakan assignment policy.
          </DialogDescription>
        </DialogHeader>
        <GroupForm />
      </DialogContent>
    </Dialog>
  );
}

export function EditGroupDialog({
  open,
  group,
}: Readonly<{
  open: boolean;
  group?: EditableGroup;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit group</DialogTitle>
          <DialogDescription>Perbarui nama atau deskripsi group IAM.</DialogDescription>
        </DialogHeader>
        <GroupForm group={group} />
      </DialogContent>
    </Dialog>
  );
}

export function GroupMembersDialog({
  open,
  group,
  users,
  members,
}: Readonly<{
  open: boolean;
  group?: GroupOption;
  users: UserOption[];
  members: GroupMember[];
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Group members</DialogTitle>
          <DialogDescription>
            {group ? `Kelola member untuk group ${group.name}.` : "Pilih group yang valid."}
          </DialogDescription>
        </DialogHeader>
        <GroupMembersForm group={group} users={users} members={members} />
      </DialogContent>
    </Dialog>
  );
}

export function GroupPoliciesDialog({
  open,
  group,
  policies,
  assignments,
}: Readonly<{
  open: boolean;
  group?: GroupOption;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Group policies</DialogTitle>
          <DialogDescription>
            {group ? `Pasang policy ke group ${group.name}.` : "Pilih group yang valid."}
          </DialogDescription>
        </DialogHeader>
        <GroupPolicyAssignmentForm group={group} policies={policies} assignments={assignments} />
      </DialogContent>
    </Dialog>
  );
}
