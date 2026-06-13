"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BotForm } from "@/features/bots/components/bot-form";
import { buildBotsDialogHref } from "@/features/bots/components/bots-dialog-state";

type EditableBot = {
  id: string;
  name: string;
};

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(buildBotsDialogHref(pathname, new URLSearchParams(searchParams.toString())), {
        scroll: false,
      });
    }
  };
}

export function CreateBotDialog({ open }: Readonly<{ open: boolean }>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah bot baru</DialogTitle>
          <DialogDescription>
            Simpan bot Telegram baru. Token akan dienkripsi sebelum masuk database.
          </DialogDescription>
        </DialogHeader>
        <BotForm />
      </DialogContent>
    </Dialog>
  );
}

export function EditBotDialog({
  open,
  bot,
}: Readonly<{
  open: boolean;
  bot?: EditableBot;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit bot</DialogTitle>
          <DialogDescription>
            Perbarui nama bot atau rotasi token Telegram bila diperlukan.
          </DialogDescription>
        </DialogHeader>
        <BotForm bot={bot} />
      </DialogContent>
    </Dialog>
  );
}
