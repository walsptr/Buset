import { FlashToast } from "@/components/flash-toast";
import type { BucketsDialogType } from "@/features/buckets/components/buckets-dialog-state";
import { BucketsTable } from "@/features/buckets/components/buckets-table";

type BucketRow = {
  id: string;
  name: string;
  description: string | null;
  defaultStorageId: string | null;
  defaultStorageName: string | null;
  createdAt: Date;
  objectCount: number;
};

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

type SelectedBucket = {
  id: string;
  name: string;
  defaultStorageName: string | null;
};

export function BucketsPage({
  buckets,
  storages,
  activeDialog,
  editingBucket,
  selectedBucket,
  objects,
  message,
  error,
  pageError,
  query,
}: Readonly<{
  buckets: BucketRow[];
  storages: StorageOption[];
  activeDialog?: BucketsDialogType;
  editingBucket?: EditableBucket;
  selectedBucket?: SelectedBucket;
  objects: ObjectRow[];
  message?: string;
  error?: string;
  pageError?: string;
  query?: string;
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <FlashToast message={message} error={error} />
      {pageError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      ) : null}

      <BucketsTable
        buckets={buckets}
        storages={storages}
        activeDialog={activeDialog}
        editingBucket={editingBucket}
        selectedBucket={selectedBucket}
        objects={objects}
        query={query}
      />
    </div>
  );
}
