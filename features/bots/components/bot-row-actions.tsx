"use client";

import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EllipsisVertical, Pencil, ShieldCheck, Trash2 } from "lucide-react";

import { deleteBotAction, verifyBotAction } from "@/app/(dashboard)/settings/bots/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildBotsDialogHref } from "@/features/bots/components/bots-dialog-state";

type BotRow = {
  id: string;
};

export function BotRowActions({
  bot,
}: Readonly<{
  bot: BotRow;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const verifyFormRef = useRef<HTMLFormElement>(null);
  const deleteFormRef = useRef<HTMLFormElement>(null);

  function openEditDialog() {
    router.push(
      buildBotsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "edit",
        id: bot.id,
      }),
      { scroll: false }
    );
  }

  return (
    <>
      <form ref={verifyFormRef} action={verifyBotAction} className="hidden">
        <input type="hidden" name="id" value={bot.id} />
      </form>
      <form ref={deleteFormRef} action={deleteBotAction} className="hidden">
        <input type="hidden" name="id" value={bot.id} />
      </form>

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <EllipsisVertical />
          <span className="sr-only">Bot actions</span>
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
