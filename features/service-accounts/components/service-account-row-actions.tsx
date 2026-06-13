"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, Pencil, Shield, Trash2 } from "lucide-react";

import { deleteServiceAccountAction } from "@/app/(dashboard)/settings/service-accounts/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildServiceAccountsDialogHref } from "@/features/service-accounts/components/service-accounts-dialog-state";

type ServiceAccountRow = {
  id: string;
};

export function ServiceAccountRowActions({
  serviceAccount,
}: Readonly<{
  serviceAccount: ServiceAccountRow;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const deleteFormRef = useRef<HTMLFormElement>(null);

  function openDialog(dialog: "edit" | "manage-policies") {
    router.push(
      buildServiceAccountsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog,
        id: serviceAccount.id,
      }),
      { scroll: false }
    );
  }

  return (
    <>
      <form ref={deleteFormRef} action={deleteServiceAccountAction} className="hidden">
        <input type="hidden" name="id" value={serviceAccount.id} />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Service account actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 min-w-52">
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
