"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, Pencil, Shield, Trash2, Users } from "lucide-react";

import { deleteGroupAction } from "@/app/(dashboard)/settings/groups/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildGroupsDialogHref } from "@/features/groups/components/groups-dialog-state";

type GroupRow = {
  id: string;
};

export function GroupRowActions({
  group,
}: Readonly<{
  group: GroupRow;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const deleteFormRef = useRef<HTMLFormElement>(null);

  function openDialog(dialog: "edit" | "manage-members" | "manage-policies") {
    router.push(
      buildGroupsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog,
        id: group.id,
      }),
      { scroll: false }
    );
  }

  return (
    <>
      <form ref={deleteFormRef} action={deleteGroupAction} className="hidden">
        <input type="hidden" name="id" value={group.id} />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Group actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 min-w-52">
          <DropdownMenuItem onClick={() => openDialog("manage-members")}>
            <Users />
            Members
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openDialog("manage-policies")}>
            <Shield />
            Policies
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openDialog("edit")}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => deleteFormRef.current?.requestSubmit()}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
