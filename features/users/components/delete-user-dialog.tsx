"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { deleteUserAction } from "@/app/(dashboard)/settings/users/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildUsersDialogHref } from "@/features/users/components/users-dialog-state";

type SelectedUser = {
  id: string;
  email: string;
  username: string;
  authProvider: "local" | "supabase";
};

export function DeleteUserDialog({
  open,
  user,
  currentUserId,
}: Readonly<{
  open: boolean;
  user?: SelectedUser;
  currentUserId: string;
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

  const canDelete = user?.authProvider === "local" && user.id !== currentUserId;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Delete user</DialogTitle>
          <DialogDescription>
            {canDelete && user
              ? `User local ${user.username} akan dihapus permanen dari Buset.`
              : "Delete hanya tersedia untuk user local selain akun yang sedang aktif."}
          </DialogDescription>
        </DialogHeader>

        {canDelete && user ? (
          <form action={deleteUserAction} className="grid gap-4">
            <input type="hidden" name="id" value={user.id} />
            <div className="rounded-xl border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
              Target: {user.username} ({user.email})
            </div>
            <p className="text-sm text-muted-foreground">
              Operasi ini akan gagal jika user masih direferensikan oleh object yang pernah
              diupload.
            </p>
            <DialogFooter>
              <Button type="submit" variant="destructive">
                Delete user
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            Tutup dialog ini dan pilih user local bila ingin melakukan delete.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
