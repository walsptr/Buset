"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, Pencil, ShieldCheck, Trash2 } from "lucide-react";

import {
  deleteStorageAction,
  verifyStorageAction,
} from "@/app/(dashboard)/settings/storages/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildStoragesDialogHref } from "@/features/storages/components/storages-dialog-state";

type StorageRow = {
  id: string;
};

export function StorageRowActions({
  storage,
}: Readonly<{
  storage: StorageRow;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const verifyFormRef = useRef<HTMLFormElement>(null);
  const deleteFormRef = useRef<HTMLFormElement>(null);

  function openEditDialog() {
    router.push(
      buildStoragesDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "edit",
        id: storage.id,
      }),
      { scroll: false }
    );
  }

  return (
    <>
      <form ref={verifyFormRef} action={verifyStorageAction} className="hidden">
        <input type="hidden" name="id" value={storage.id} />
      </form>
      <form ref={deleteFormRef} action={deleteStorageAction} className="hidden">
        <input type="hidden" name="id" value={storage.id} />
      </form>

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Storage actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 min-w-48">
          <DropdownMenuItem onClick={openEditDialog}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => verifyFormRef.current?.requestSubmit()}>
            <ShieldCheck />
            Verify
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
