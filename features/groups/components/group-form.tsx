import Link from "next/link";

import { createGroupAction, updateGroupAction } from "@/app/(dashboard)/settings/groups/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditableGroup = {
  id: string;
  name: string;
  description: string | null;
};

export function GroupForm({
  group,
}: Readonly<{
  group?: EditableGroup;
}>) {
  const isEdit = Boolean(group);

  return (
    <form action={isEdit ? updateGroupAction : createGroupAction} className="space-y-4">
      {isEdit ? <input type="hidden" name="id" value={group?.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama group</Label>
        <Input
          id="name"
          name="name"
          placeholder="Operators"
          defaultValue={group?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Input
          id="description"
          name="description"
          placeholder="Tim operator harian"
          defaultValue={group?.description ?? ""}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">{isEdit ? "Simpan perubahan" : "Buat group"}</Button>
        {isEdit ? (
          <Link href="/settings/groups" className={buttonVariants({ variant: "outline" })}>
            Batal edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
