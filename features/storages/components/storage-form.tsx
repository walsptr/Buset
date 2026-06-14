import Link from "next/link";

import {
  createStorageAction,
  updateStorageAction,
} from "@/app/(dashboard)/settings/storages/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
        <Select
          name="botId"
          defaultValue={storage?.botId}
          required
          disabled={!hasSelectableBots}
        >
          <SelectTrigger id="botId">
            <SelectValue
              placeholder={hasSelectableBots ? "Pilih bot aktif" : "Belum ada bot tersedia"}
            />
          </SelectTrigger>
          <SelectContent>
            {bots.map((bot) => (
              <SelectItem
              key={bot.id}
              value={bot.id}
              disabled={bot.status !== "active" && bot.id !== storage?.botId}
              >
              {bot.name} ({bot.status})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
        <Select
          name="type"
          defaultValue={storage?.type}
          required
        >
          <SelectTrigger id="type">
            <SelectValue placeholder="Pilih tipe storage" />
          </SelectTrigger>
          <SelectContent>
            {storageTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
