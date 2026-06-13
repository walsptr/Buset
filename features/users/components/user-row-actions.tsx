"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, KeyRound, Shield, ToggleLeft, Trash2 } from "lucide-react";

import { updateUserStatusAction } from "@/app/(dashboard)/settings/users/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildUsersDialogHref } from "@/features/users/components/users-dialog-state";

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

export function UserRowActions({
  user,
  currentUserId,
}: Readonly<{
  user: UserRow;
  currentUserId: string;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusFormRef = useRef<HTMLFormElement>(null);
  const isCurrentUser = user.id === currentUserId;
  const canResetPassword = user.authProvider === "local";
  const canDelete = user.authProvider === "local" && !isCurrentUser;

  function openDialog(dialog: "reset-password" | "assign-policy" | "delete") {
    router.push(
      buildUsersDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog,
        userId: user.id,
      }),
      {
        scroll: false,
      }
    );
  }

  return (
    <>
      <form ref={statusFormRef} action={updateUserStatusAction} className="hidden">
        <input type="hidden" name="id" value={user.id} />
        <input type="hidden" name="isActive" value={String(!user.isActive)} />
      </form>

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">User actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 min-w-52">
          <DropdownMenuItem onClick={() => openDialog("assign-policy")}>
            <Shield />
            Assign policy
          </DropdownMenuItem>

          {canResetPassword ? (
            <DropdownMenuItem onClick={() => openDialog("reset-password")}>
              <KeyRound />
              Reset password
            </DropdownMenuItem>
          ) : null}

          {!isCurrentUser ? (
            <DropdownMenuItem
              onClick={(event) => {
                event.preventDefault();
                statusFormRef.current?.requestSubmit();
              }}
            >
              <ToggleLeft />
              {user.isActive ? "Disable" : "Enable"}
            </DropdownMenuItem>
          ) : null}

          {canDelete ? (
            <DropdownMenuItem variant="destructive" onClick={() => openDialog("delete")}>
              <Trash2 />
              Delete
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
