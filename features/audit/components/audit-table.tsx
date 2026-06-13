"use client";

import { type ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type AuditLogRow = {
  id: string;
  actorType: string;
  actorId: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function formatMetadata(metadata: Record<string, unknown> | null) {
  if (!metadata) {
    return "Tidak ada metadata.";
  }

  const serialized = JSON.stringify(metadata);

  if (!serialized) {
    return "Tidak ada metadata.";
  }

  return serialized.length > 120 ? `${serialized.slice(0, 117)}...` : serialized;
}

function formatMetadataDetail(metadata: Record<string, unknown> | null) {
  if (!metadata) {
    return "Tidak ada metadata.";
  }

  const serialized = JSON.stringify(metadata, null, 2);

  return serialized || "Tidak ada metadata.";
}

export function AuditTable({
  logs,
}: Readonly<{
  logs: AuditLogRow[];
}>) {
  const columns: ColumnDef<AuditLogRow>[] = [
    {
      accessorKey: "action",
      header: "Action",
      meta: {
        headerClassName: "w-[17%] whitespace-normal",
        cellClassName: "align-top whitespace-normal",
      },
      cell: ({ row }) => {
        const log = row.original;

        return (
          <div className="flex flex-col gap-1">
            <span className="break-words text-sm font-medium leading-5">{log.action}</span>
            <Badge variant="outline" className="w-fit text-[11px]">
              {log.actorType}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "actorId",
      header: "Actor",
      meta: {
        headerClassName: "w-[20%] whitespace-normal",
        cellClassName: "align-top whitespace-normal",
      },
      cell: ({ row }) => {
        const log = row.original;

        return (
          <div className="flex flex-col gap-0.5">
            <span className="break-all text-sm font-medium leading-5">
              {log.actorId ?? "system"}
            </span>
            <span className="text-xs text-muted-foreground">{log.actorType}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "resourceType",
      header: "Resource",
      meta: {
        headerClassName: "w-[20%] whitespace-normal",
        cellClassName: "align-top whitespace-normal",
      },
      cell: ({ row }) => {
        const log = row.original;

        return (
          <div className="flex flex-col gap-0.5">
            <span className="break-words text-sm font-medium leading-5">{log.resourceType}</span>
            <span className="break-all text-xs text-muted-foreground">{log.resourceId}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "metadata",
      header: "Metadata",
      meta: {
        headerClassName: "w-[28%] whitespace-normal",
        cellClassName: "align-top whitespace-normal",
      },
      cell: ({ row }) => {
        const log = row.original;

        if (!log.metadata) {
          return (
            <span className="block truncate text-xs text-muted-foreground">
              {formatMetadata(log.metadata)}
            </span>
          );
        }

        return (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className="block w-full cursor-help overflow-hidden text-left"
                />
              }
            >
              <code className="block truncate text-xs text-muted-foreground">
                {formatMetadata(log.metadata)}
              </code>
            </TooltipTrigger>
            <TooltipContent
              align="start"
              side="top"
              className="max-w-md whitespace-pre-wrap break-words rounded-xl px-3 py-2"
            >
              <code className="block text-[11px] leading-5 text-background">
                {formatMetadataDetail(log.metadata)}
              </code>
            </TooltipContent>
          </Tooltip>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      meta: {
        headerClassName: "w-[15%] text-right",
        cellClassName: "align-top text-right text-sm whitespace-nowrap",
      },
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
  ];

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle>Audit trail terbaru</CardTitle>
        <CardDescription>
          Feed event login, upload, delete, perubahan IAM, dan operasi S3 terbaru.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={logs}
          getRowId={(row) => row.id}
          emptyMessage="Belum ada audit log yang tercatat."
          tableClassName="table-fixed"
        />
      </CardContent>
    </Card>
  );
}
