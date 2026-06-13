"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { LocalUserForm } from "@/features/users/components/local-user-form";
import { buildUsersDialogHref } from "@/features/users/components/users-dialog-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CreateUserDialog({
  open,
}: Readonly<{
  open: boolean;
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
          <DialogTitle>Buat user local</DialogTitle>
          <DialogDescription>
            Akun local dipakai sebagai jalur auth utama untuk self-hosted deployment.
          </DialogDescription>
        </DialogHeader>
        <LocalUserForm />
      </DialogContent>
    </Dialog>
  );
}
