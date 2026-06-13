"use client";

import { useRef } from "react";
import { EllipsisVertical, Download, Trash2 } from "lucide-react";

import { deleteObjectAction, downloadObjectAction } from "@/app/(dashboard)/buckets/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ObjectRow = {
  id: string;
  bucketId: string;
};

export function ObjectRowActions({
  object,
}: Readonly<{
  object: ObjectRow;
}>) {
  const downloadFormRef = useRef<HTMLFormElement>(null);
  const deleteFormRef = useRef<HTMLFormElement>(null);

  return (
    <>
      <form ref={downloadFormRef} action={downloadObjectAction} className="hidden">
        <input type="hidden" name="id" value={object.id} />
      </form>
      <form ref={deleteFormRef} action={deleteObjectAction} className="hidden">
        <input type="hidden" name="id" value={object.id} />
        <input type="hidden" name="bucketId" value={object.bucketId} />
        <input type="hidden" name="dialog" value="manage-objects" />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Object actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 min-w-48">
          <DropdownMenuItem onClick={() => downloadFormRef.current?.requestSubmit()}>
            <Download />
            Download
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
