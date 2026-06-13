"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, FolderOpen, Pencil, Trash2, Upload } from "lucide-react";

import { deleteBucketAction } from "@/app/(dashboard)/buckets/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildBucketsDialogHref } from "@/features/buckets/components/buckets-dialog-state";

type BucketRow = {
  id: string;
};

export function BucketRowActions({
  bucket,
}: Readonly<{
  bucket: BucketRow;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const deleteFormRef = useRef<HTMLFormElement>(null);

  function openDialog(dialog: "edit" | "manage-objects" | "upload-object") {
    router.push(
      buildBucketsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog,
        id: bucket.id,
      }),
      { scroll: false }
    );
  }

  return (
    <>
      <form ref={deleteFormRef} action={deleteBucketAction} className="hidden">
        <input type="hidden" name="id" value={bucket.id} />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Bucket actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 min-w-52">
          <DropdownMenuItem onClick={() => openDialog("manage-objects")}>
            <FolderOpen />
            Explorer
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openDialog("upload-object")}>
            <Upload />
            Upload object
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
