"use client";

import { useRef } from "react";
import { EllipsisVertical, ToggleLeft, Trash2 } from "lucide-react";

import {
  deleteApiKeyAction,
  updateApiKeyStatusAction,
} from "@/app/(dashboard)/settings/api-keys/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ApiKeyRow = {
  id: string;
  isActive: boolean;
};

export function ApiKeyRowActions({
  apiKey,
}: Readonly<{
  apiKey: ApiKeyRow;
}>) {
  const statusFormRef = useRef<HTMLFormElement>(null);
  const deleteFormRef = useRef<HTMLFormElement>(null);

  return (
    <>
      <form ref={statusFormRef} action={updateApiKeyStatusAction} className="hidden">
        <input type="hidden" name="id" value={apiKey.id} />
        <input type="hidden" name="isActive" value={String(!apiKey.isActive)} />
      </form>
      <form ref={deleteFormRef} action={deleteApiKeyAction} className="hidden">
        <input type="hidden" name="id" value={apiKey.id} />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">API key actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 min-w-48">
          <DropdownMenuItem onClick={() => statusFormRef.current?.requestSubmit()}>
            <ToggleLeft />
            {apiKey.isActive ? "Deactivate" : "Activate"}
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
