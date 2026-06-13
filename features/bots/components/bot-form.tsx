import Link from "next/link";

import { createBotAction, updateBotAction } from "@/app/(dashboard)/settings/bots/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditableBot = {
  id: string;
  name: string;
};

export function BotForm({
  bot,
}: Readonly<{
  bot?: EditableBot;
}>) {
  const isEdit = Boolean(bot);

  return (
    <form action={isEdit ? updateBotAction : createBotAction} className="space-y-4">
      {isEdit ? <input type="hidden" name="id" value={bot?.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama bot</Label>
        <Input
          id="name"
          name="name"
          placeholder="bot-telegram-ops"
          defaultValue={bot?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="token">{isEdit ? "Token baru" : "Token bot"}</Label>
        <Input
          id="token"
          name="token"
          type="password"
          placeholder={isEdit ? "Kosongkan jika tidak diganti" : "123456:ABCDEF..."}
          required={!isEdit}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">{isEdit ? "Simpan perubahan" : "Buat bot"}</Button>
        {isEdit ? (
          <Link href="/settings/bots" className={buttonVariants({ variant: "outline" })}>
            Batal edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
