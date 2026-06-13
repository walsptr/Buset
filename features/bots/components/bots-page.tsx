import { FlashToast } from "@/components/flash-toast";
import type { BotsDialogType } from "@/features/bots/components/bots-dialog-state";
import { BotsTable } from "@/features/bots/components/bots-table";

type BotRow = {
  id: string;
  name: string;
  username: string | null;
  telegramName: string | null;
  status: string;
  lastVerifiedAt: Date | null;
  lastError: string | null;
};

export function BotsPage({
  bots,
  activeDialog,
  editingBot,
  message,
  error,
  pageError,
}: Readonly<{
  bots: BotRow[];
  activeDialog?: BotsDialogType;
  editingBot?: { id: string; name: string };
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

      <BotsTable bots={bots} activeDialog={activeDialog} editingBot={editingBot} />
    </div>
  );
}
