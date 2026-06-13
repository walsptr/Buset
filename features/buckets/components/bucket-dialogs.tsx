"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BucketForm } from "@/features/buckets/components/bucket-form";
import { buildBucketsDialogHref } from "@/features/buckets/components/buckets-dialog-state";
import { ObjectUploadForm } from "@/features/buckets/components/object-upload-form";
import { ObjectsTable } from "@/features/buckets/components/objects-table";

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

type SelectedBucket = {
  id: string;
  name: string;
  defaultStorageName: string | null;
};

type ObjectRow = {
  id: string;
  bucketId: string;
  objectKey: string;
  originalFilename: string;
  mimeType: string;
  fileSize: bigint;
  encryptedSize: bigint;
  createdAt: Date;
};

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(
        buildBucketsDialogHref(pathname, new URLSearchParams(searchParams.toString())),
        { scroll: false }
      );
    }
  };
}

export function CreateBucketDialog({
  open,
  storages,
}: Readonly<{
  open: boolean;
  storages: StorageOption[];
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah bucket baru</DialogTitle>
          <DialogDescription>
            Bucket dipakai sebagai namespace object storage. Setiap bucket wajib memilih default
            storage untuk jalur upload object.
          </DialogDescription>
        </DialogHeader>
        <BucketForm storages={storages} />
      </DialogContent>
    </Dialog>
  );
}

export function EditBucketDialog({
  open,
  storages,
  bucket,
}: Readonly<{
  open: boolean;
  storages: StorageOption[];
  bucket?: EditableBucket;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit bucket</DialogTitle>
          <DialogDescription>Perbarui bucket dan default storage sesuai kebutuhan.</DialogDescription>
        </DialogHeader>
        <BucketForm bucket={bucket} storages={storages} />
      </DialogContent>
    </Dialog>
  );
}

export function UploadObjectDialog({
  open,
  bucket,
}: Readonly<{
  open: boolean;
  bucket?: SelectedBucket;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload object</DialogTitle>
          <DialogDescription>
            {bucket ? `Upload object baru ke bucket ${bucket.name}.` : "Pilih bucket yang valid."}
          </DialogDescription>
        </DialogHeader>
        <ObjectUploadForm bucket={bucket} dialog="manage-objects" />
      </DialogContent>
    </Dialog>
  );
}

export function BucketObjectsDialog({
  open,
  bucket,
  objects,
  query,
}: Readonly<{
  open: boolean;
  bucket?: SelectedBucket;
  objects: ObjectRow[];
  query?: string;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const handleOpenChange = useCloseDialog();

  function openUploadDialog() {
    if (!bucket) {
      return;
    }

    router.push(
      buildBucketsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "upload-object",
        id: bucket.id,
      }),
      { scroll: false }
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle>Object explorer</DialogTitle>
          <DialogDescription>
            {bucket ? `Daftar object untuk bucket ${bucket.name}.` : "Pilih bucket yang valid."}
          </DialogDescription>
        </DialogHeader>
        <ObjectsTable bucket={bucket} objects={objects} query={query} />
        {bucket ? (
          <DialogFooter>
            <Button type="button" onClick={openUploadDialog}>
              Upload object
            </Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
