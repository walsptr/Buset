import Link from "next/link";

import {
  createStorageAction,
  updateStorageAction,
} from "@/app/(dashboard)/settings/storages/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

const storageTypes = [
  { value: "group", label: "Group" },
  { value: "supergroup", label: "Supergroup" },
  { value: "channel", label: "Channel" },
] as const;

export function StorageForm({
  storage,
  bots,
}: Readonly<{
  storage?: EditableStorage;
  bots: StorageBotOption[];
}>) {
  const isEdit = Boolean(storage);
  const activeBotCount = bots.filter((bot) => bot.status === "active").length;
  const hasSelectableBots = bots.length > 0;

  return (
    <form action={isEdit ? updateStorageAction : createStorageAction} className="space-y-4">
      {isEdit ? <input type="hidden" name="id" value={storage?.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama storage</Label>
        <Input
          id="name"
          name="name"
          placeholder="ops-backup-channel"
          defaultValue={storage?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="botId">Bot</Label>
        {activeBotCount === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada bot aktif. Verifikasi bot terlebih dahulu sebelum dipakai oleh
            storage.
          </p>
        ) : null}
        <select
          id="botId"
          name="botId"
          defaultValue={storage?.botId}
          required
          disabled={!hasSelectableBots}
          className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm"
        >
          <option value="">
            {hasSelectableBots ? "Pilih bot aktif" : "Belum ada bot tersedia"}
          </option>
          {bots.map((bot) => (
            <option
              key={bot.id}
              value={bot.id}
              disabled={bot.status !== "active" && bot.id !== storage?.botId}
            >
              {bot.name} ({bot.status})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="chatId">Chat ID</Label>
        <Input
          id="chatId"
          name="chatId"
          placeholder="-1001234567890"
          defaultValue={storage?.chatId}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <select
          id="type"
          name="type"
          defaultValue={storage?.type}
          required
          className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm"
        >
          <option value="">Pilih tipe storage</option>
          {storageTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">{isEdit ? "Simpan perubahan" : "Buat storage"}</Button>
        {isEdit ? (
          <Link href="/settings/storages" className={buttonVariants({ variant: "outline" })}>
            Batal edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
