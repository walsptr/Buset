"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";

import { deletePolicyAction } from "@/app/(dashboard)/settings/policies/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildPoliciesDialogHref } from "@/features/policies/components/policies-dialog-state";

type PolicyRow = {
  id: string;
};

export function PolicyRowActions({
  policy,
}: Readonly<{
  policy: PolicyRow;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const deleteFormRef = useRef<HTMLFormElement>(null);

  function openEditDialog() {
    router.push(
      buildPoliciesDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "edit",
        id: policy.id,
      }),
      { scroll: false }
    );
  }

  return (
    <>
      <form ref={deleteFormRef} action={deletePolicyAction} className="hidden">
        <input type="hidden" name="id" value={policy.id} />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Policy actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 min-w-44">
          <DropdownMenuItem onClick={openEditDialog}>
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
