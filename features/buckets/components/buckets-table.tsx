"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  BucketObjectsDialog,
  CreateBucketDialog,
  EditBucketDialog,
  UploadObjectDialog,
} from "@/features/buckets/components/bucket-dialogs";
import {
  buildBucketsDialogHref,
  type BucketsDialogType,
} from "@/features/buckets/components/buckets-dialog-state";
import { BucketRowActions } from "@/features/buckets/components/bucket-row-actions";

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

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
  }).format(value);
}

export function BucketsTable({
  buckets,
  storages,
  objects,
  query,
  activeDialog,
  editingBucket,
  selectedBucket,
}: Readonly<{
  buckets: BucketRow[];
  storages: StorageOption[];
  objects: ObjectRow[];
  query?: string;
  activeDialog?: BucketsDialogType;
  editingBucket?: EditableBucket;
  selectedBucket?: SelectedBucket;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [textQuery, setTextQuery] = useState("");
  const normalizedQuery = textQuery.trim().toLowerCase();
  const filteredBuckets = useMemo(
    () =>
      buckets.filter((bucket) =>
        [bucket.name, bucket.description ?? "", bucket.defaultStorageName ?? ""].some((value) =>
          value.toLowerCase().includes(normalizedQuery)
        )
      ),
    [buckets, normalizedQuery]
  );

  function openCreateDialog() {
    router.push(
      buildBucketsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<BucketRow>[] = [
    {
      accessorKey: "name",
      header: "Bucket",
      cell: ({ row }) => {
        const bucket = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {bucket.name}
              {selectedBucket?.id === bucket.id ? " (aktif)" : ""}
            </span>
            <span className="text-xs text-muted-foreground">
              {bucket.description ?? "Tanpa deskripsi"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "defaultStorageName",
      header: "Default storage",
      cell: ({ row }) => row.original.defaultStorageName ?? "-",
    },
    {
      accessorKey: "objectCount",
      header: "Objects",
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: "actions",
      header: "Actions",
      meta: {
        headerClassName: "text-right",
        cellClassName: "text-right",
      },
      cell: ({ row }) => <div className="flex justify-end"><BucketRowActions bucket={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar bucket</CardTitle>
              <CardDescription>
                Kelola namespace object storage dan buka object explorer langsung dari tabel.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={textQuery}
                  onChange={(event) => setTextQuery(event.target.value)}
                  placeholder="Cari bucket atau storage"
                  className="pl-9"
                />
              </div>
              <Button type="button" onClick={openCreateDialog}>
                <Plus />
                Create
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredBuckets}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada bucket yang tersimpan."
          />
        </CardContent>
      </Card>

      <CreateBucketDialog open={activeDialog === "create"} storages={storages} />
      <EditBucketDialog
        open={activeDialog === "edit"}
        storages={storages}
        bucket={editingBucket}
      />
      <BucketObjectsDialog
        open={activeDialog === "manage-objects"}
        bucket={selectedBucket}
        objects={objects}
        query={query}
      />
      <UploadObjectDialog open={activeDialog === "upload-object"} bucket={selectedBucket} />
    </>
  );
}
