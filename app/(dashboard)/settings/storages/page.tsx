import { StoragesPage } from "@/features/storages/components/storages-page";
import { isStoragesDialogType } from "@/features/storages/components/storages-dialog-state";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { listTelegramBots } from "@/repositories/telegram-bot-repository";
import {
  getTelegramStorageById,
  listTelegramStorages,
} from "@/repositories/telegram-storage-repository";
import { assertDashboardPermission } from "@/services/authorization-service";

type SearchParams = Promise<{
  dialog?: string;
  id?: string;
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function TelegramStoragesPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isStoragesDialogType(rawDialog) ? rawDialog : undefined;
  const editId = activeDialog === "edit" ? getQueryValue(params?.id) : undefined;
  const message = getQueryValue(params?.message);
  const error = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return <StoragesPage storages={[]} bots={[]} pageError="Sesi user tidak ditemukan." />;
  }

  let storages: Awaited<ReturnType<typeof listTelegramStorages>> = [];
  let bots: Awaited<ReturnType<typeof listTelegramBots>> = [];
  let editingStorage: Awaited<ReturnType<typeof getTelegramStorageById>> | null = null;
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.storage.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bot.list,
      resource: GLOBAL_RESOURCE,
    });
    [storages, bots, editingStorage] = await Promise.all([
      listTelegramStorages(),
      listTelegramBots(),
      editId ? getTelegramStorageById(editId) : Promise.resolve(null),
    ]);
  } catch (caughtError) {
    storages = [];
    bots = [];
    editingStorage = null;
    pageError =
      caughtError instanceof Error ? caughtError.message : "Akses ke halaman storages ditolak.";
  }

  return (
    <StoragesPage
      storages={storages}
      bots={bots.map((bot) => ({
        id: bot.id,
        name: bot.name,
        status: bot.status,
      }))}
      activeDialog={activeDialog}
      editingStorage={
        editingStorage
          ? {
              id: editingStorage.id,
              name: editingStorage.name,
              botId: editingStorage.botId,
              chatId: editingStorage.chatId,
              type: editingStorage.type,
            }
          : undefined
      }
      message={message}
      error={error}
      pageError={editId && !editingStorage ? "Storage yang ingin diedit tidak ditemukan." : pageError}
    />
  );
}
