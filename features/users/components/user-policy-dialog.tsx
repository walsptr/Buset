"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { UserPolicyAssignmentForm } from "@/features/users/components/user-policy-assignment-form";
import { buildUsersDialogHref } from "@/features/users/components/users-dialog-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SelectedUser = {
  id: string;
  email: string;
  username: string;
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

export function UserPolicyDialog({
  open,
  user,
  policies,
  assignments,
}: Readonly<{
  open: boolean;
  user?: SelectedUser;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(buildUsersDialogHref(pathname, new URLSearchParams(searchParams.toString())), {
        scroll: false,
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Direct user policies</DialogTitle>
          <DialogDescription>
            {user
              ? `Kelola policy langsung untuk ${user.email}.`
              : "Pilih user dari tabel untuk memasang atau melepas policy langsung."}
          </DialogDescription>
        </DialogHeader>
        <UserPolicyAssignmentForm user={user} policies={policies} assignments={assignments} />
      </DialogContent>
    </Dialog>
  );
}
