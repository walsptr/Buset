import Link from "next/link";

import {
  createBucketAction,
  updateBucketAction,
} from "@/app/(dashboard)/buckets/actions";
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

type StorageOption = {
  id: string;
  name: string;
  title: string | null;
};

type EditableBucket = {
  id: string;
  name: string;
  description: string | null;
  defaultStorageId: string | null;
};

export function BucketForm({
  bucket,
  storages,
}: Readonly<{
  bucket?: EditableBucket;
  storages: StorageOption[];
}>) {
  const isEdit = Boolean(bucket);
  const hasStorages = storages.length > 0;

  return (
    <form action={isEdit ? updateBucketAction : createBucketAction} className="space-y-4">
      {isEdit ? <input type="hidden" name="id" value={bucket?.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama bucket</Label>
        <Input
          id="name"
          name="name"
          placeholder="documents"
          defaultValue={bucket?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Input
          id="description"
          name="description"
          placeholder="Arsip dokumen internal"
          defaultValue={bucket?.description ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="defaultStorageId">Default storage</Label>
        {!hasStorages ? (
          <p className="text-sm text-muted-foreground">
            Belum ada storage verified yang siap dipakai bucket.
          </p>
        ) : null}
        <Select
          name="defaultStorageId"
          defaultValue={bucket?.defaultStorageId ?? undefined}
          required
          disabled={!hasStorages}
        >
          <SelectTrigger id="defaultStorageId">
            <SelectValue
              placeholder={hasStorages ? "Pilih default storage" : "Belum ada storage tersedia"}
            />
          </SelectTrigger>
          <SelectContent>
            {storages.map((storage) => (
              <SelectItem key={storage.id} value={storage.id}>
                {storage.name}
                {storage.title ? ` (${storage.title})` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={!hasStorages}>
          {isEdit ? "Simpan perubahan" : "Buat bucket"}
        </Button>
        {isEdit ? (
          <Link href="/buckets" className={buttonVariants({ variant: "outline" })}>
            Batal edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
