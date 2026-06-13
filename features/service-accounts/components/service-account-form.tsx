import Link from "next/link";

import {
  createServiceAccountAction,
  updateServiceAccountAction,
} from "@/app/(dashboard)/settings/service-accounts/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditableServiceAccount = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
};

export function ServiceAccountForm({
  serviceAccount,
}: Readonly<{
  serviceAccount?: EditableServiceAccount;
}>) {
  const isEdit = Boolean(serviceAccount);

  return (
    <form
      action={isEdit ? updateServiceAccountAction : createServiceAccountAction}
      className="space-y-4"
    >
      {isEdit ? <input type="hidden" name="id" value={serviceAccount?.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama</Label>
        <Input
          id="name"
          name="name"
          placeholder="backup-worker"
          defaultValue={serviceAccount?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Input
          id="description"
          name="description"
          placeholder="Dipakai oleh job backup harian"
          defaultValue={serviceAccount?.description ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="isActive">Status</Label>
        <select
          id="isActive"
          name="isActive"
          defaultValue={String(serviceAccount?.isActive ?? true)}
          className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">
          {isEdit ? "Simpan perubahan" : "Buat service account"}
        </Button>
        {isEdit ? (
          <Link
            href="/settings/service-accounts"
            className={buttonVariants({ variant: "outline" })}
          >
            Batal edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
