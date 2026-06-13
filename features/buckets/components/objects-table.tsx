"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ObjectRowActions } from "@/features/buckets/components/object-row-actions";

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
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function formatBytes(value: bigint) {
  const units = ["B", "KB", "MB", "GB"];
  let size = Number(value);
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export function ObjectsTable({
  bucket,
  objects,
  query,
}: Readonly<{
  bucket?: SelectedBucket;
  objects: ObjectRow[];
  query?: string;
}>) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const columns: ColumnDef<ObjectRow>[] = [
    {
      accessorKey: "objectKey",
      header: "Object key",
      meta: {
        cellClassName: "font-medium",
      },
    },
    {
      accessorKey: "originalFilename",
      header: "Filename",
    },
    {
      accessorKey: "mimeType",
      header: "MIME",
    },
    {
      accessorKey: "fileSize",
      header: "File size",
      cell: ({ row }) => formatBytes(row.original.fileSize),
    },
    {
      accessorKey: "encryptedSize",
      header: "Encrypted",
      cell: ({ row }) => formatBytes(row.original.encryptedSize),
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
      cell: ({ row }) => <div className="flex justify-end"><ObjectRowActions object={row.original} /></div>,
    },
  ];

  return (
    <div className="space-y-4">
      {bucket ? (
        <form action={pathname} className="flex w-full max-w-sm gap-2">
          <input type="hidden" name="dialog" value="manage-objects" />
          <input type="hidden" name="id" value={bucket.id} />
          {Array.from(searchParams.entries())
            .filter(([key]) => !["dialog", "id", "q", "message", "error"].includes(key))
            .map(([key, value]) => (
              <input key={key} type="hidden" name={key} value={value} />
            ))}
          <Input name="q" placeholder="Cari object key..." defaultValue={query} />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      ) : null}
      {bucket ? (
        <DataTable
          columns={columns}
          data={objects}
          getRowId={(row) => row.id}
          emptyMessage="Belum ada object pada bucket ini."
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Belum ada bucket aktif yang dipilih untuk explorer object.
        </p>
      )}
    </div>
  );
}
