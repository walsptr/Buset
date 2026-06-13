"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StorageForm } from "@/features/storages/components/storage-form";
import { buildStoragesDialogHref } from "@/features/storages/components/storages-dialog-state";

type StorageBotOption = {
  id: string;
  name: string;
  status: string;
};

type EditableStorage = {
  id: string;
  name: string;
  botId: string;
  chatId: string;
  type: "group" | "supergroup" | "channel";
};

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(
        buildStoragesDialogHref(pathname, new URLSearchParams(searchParams.toString())),
        { scroll: false }
      );
    }
  };
}

export function CreateStorageDialog({
  open,
  bots,
}: Readonly<{
  open: boolean;
  bots: StorageBotOption[];
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah storage baru</DialogTitle>
          <DialogDescription>
            Storage memakai bot aktif untuk memverifikasi akses ke group, supergroup, atau
            channel Telegram.
          </DialogDescription>
        </DialogHeader>
        <StorageForm bots={bots} />
      </DialogContent>
    </Dialog>
  );
}

export function EditStorageDialog({
  open,
  bots,
  storage,
}: Readonly<{
  open: boolean;
  bots: StorageBotOption[];
  storage?: EditableStorage;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit storage</DialogTitle>
          <DialogDescription>
            Perbarui bot, chat ID, atau tipe storage Telegram sesuai kebutuhan.
          </DialogDescription>
        </DialogHeader>
        <StorageForm storage={storage} bots={bots} />
      </DialogContent>
    </Dialog>
  );
}
