"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { LocalUserPasswordResetForm } from "@/features/users/components/local-user-password-reset-form";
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
  authProvider: "local" | "supabase";
};

export function ResetUserPasswordDialog({
  open,
  user,
}: Readonly<{
  open: boolean;
  user?: SelectedUser;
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
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>
            Password hanya bisa direset untuk user provider local. Session local lama akan otomatis
            dicabut.
          </DialogDescription>
        </DialogHeader>
        <LocalUserPasswordResetForm user={user} />
      </DialogContent>
    </Dialog>
  );
}
