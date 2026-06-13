import { uploadObjectAction } from "@/app/(dashboard)/buckets/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SelectedBucket = {
  id: string;
  name: string;
  defaultStorageName: string | null;
};

export function ObjectUploadForm({
  bucket,
  dialog,
}: Readonly<{
  bucket?: SelectedBucket;
  dialog?: "upload-object" | "manage-objects";
}>) {
  return (
    <>
      {bucket ? (
        <form action={uploadObjectAction} className="space-y-4">
          <input type="hidden" name="bucketId" value={bucket.id} />
          <input type="hidden" name="dialog" value={dialog ?? "manage-objects"} />

          <div className="rounded-xl border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            Object baru akan dienkripsi lalu dikirim ke default storage bucket {bucket.name}
            {bucket.defaultStorageName ? ` (${bucket.defaultStorageName})` : ""}.
          </div>

          <div className="space-y-2">
            <Label htmlFor="objectKey">Object key</Label>
            <Input id="objectKey" name="objectKey" placeholder="archive/contract.pdf" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">File</Label>
            <Input id="file" name="file" type="file" required />
          </div>

          <Button type="submit">Upload object</Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          Explorer object akan aktif setelah minimal satu bucket tersedia dan dipilih.
        </p>
      )}
    </>
  );
}
