import { FlashToast } from "@/components/flash-toast";
import type { StoragesDialogType } from "@/features/storages/components/storages-dialog-state";
import { StoragesTable } from "@/features/storages/components/storages-table";

type StorageRow = {
  id: string;
  name: string;
  title: string | null;
  botId: string;
  botName: string;
  chatId: string;
  type: "group" | "supergroup" | "channel";
  status: string;
  lastVerifiedAt: Date | null;
  lastError: string | null;
};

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

export function StoragesPage({
  storages,
  bots,
  activeDialog,
  editingStorage,
  message,
  error,
  pageError,
}: Readonly<{
  storages: StorageRow[];
  bots: StorageBotOption[];
  activeDialog?: StoragesDialogType;
  editingStorage?: EditableStorage;
  message?: string;
  error?: string;
  pageError?: string;
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <FlashToast message={message} error={error} />
      {pageError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      ) : null}

      <StoragesTable
        storages={storages}
        bots={bots}
        activeDialog={activeDialog}
        editingStorage={editingStorage}
      />
    </div>
  );
}
