import { BotsPage } from "@/features/bots/components/bots-page";
import { isBotsDialogType } from "@/features/bots/components/bots-dialog-state";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { getTelegramBotById, listTelegramBots } from "@/repositories/telegram-bot-repository";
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

export default async function TelegramBotsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isBotsDialogType(rawDialog) ? rawDialog : undefined;
  const editId = activeDialog === "edit" ? getQueryValue(params?.id) : undefined;
  const message = getQueryValue(params?.message);
  const error = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return <BotsPage bots={[]} pageError="Sesi user tidak ditemukan." />;
  }

  let bots: Awaited<ReturnType<typeof listTelegramBots>> = [];
  let editingBot: Awaited<ReturnType<typeof getTelegramBotById>> | null = null;
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bot.list,
      resource: GLOBAL_RESOURCE,
    });
    bots = await listTelegramBots();
    editingBot = editId ? await getTelegramBotById(editId) : null;
  } catch (caughtError) {
    bots = [];
    editingBot = null;
    pageError = caughtError instanceof Error ? caughtError.message : "Akses ke halaman bots ditolak.";
  }

  return (
    <BotsPage
      bots={bots}
      activeDialog={activeDialog}
      editingBot={editingBot ? { id: editingBot.id, name: editingBot.name } : undefined}
      message={message}
      error={error}
      pageError={editId && !editingBot ? "Bot yang ingin diedit tidak ditemukan." : pageError}
    />
  );
}
