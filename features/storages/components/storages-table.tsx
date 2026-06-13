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
  CreateStorageDialog,
  EditStorageDialog,
} from "@/features/storages/components/storage-dialogs";
import {
  buildStoragesDialogHref,
  type StoragesDialogType,
} from "@/features/storages/components/storages-dialog-state";
import { StorageRowActions } from "@/features/storages/components/storage-row-actions";
import { StorageStatusBadge } from "@/features/storages/components/storage-status-badge";

type StorageRow = {
  id: string;
  name: string;
  title: string | null;
  botId: string;
  botName: string;
  chatId: string;
  type: "group" | "supergroup" | "channel";
  status: string;
  lastVerifiedAt: Date | null;
  lastError: string | null;
};

type StorageBotOption = {
  id: string;
  name: string;
  status: string;
};

type EditableStorage = {
  id: string;
  name: string;
  botId: string;
  chatId: string;
  type: "group" | "supergroup" | "channel";
};

function formatDate(value: Date | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function StoragesTable({
  storages,
  bots,
  activeDialog,
  editingStorage,
}: Readonly<{
  storages: StorageRow[];
  bots: StorageBotOption[];
  activeDialog?: StoragesDialogType;
  editingStorage?: EditableStorage;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredStorages = useMemo(
    () =>
      storages.filter((storage) =>
        [storage.name, storage.chatId, storage.type, storage.status, storage.botName, storage.title ?? ""]
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      ),
    [normalizedQuery, storages]
  );

  function openCreateDialog() {
    router.push(
      buildStoragesDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<StorageRow>[] = [
    {
      accessorKey: "name",
      header: "Storage",
      cell: ({ row }) => {
        const storage = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{storage.name}</span>
            <span className="text-xs text-muted-foreground">{storage.id}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "title",
      header: "Telegram",
      cell: ({ row }) => {
        const storage = row.original;

        return (
          <div className="flex flex-col">
            <span>{storage.title ?? "-"}</span>
            <span className="text-xs text-muted-foreground">{storage.chatId}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "botName",
      header: "Bot",
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => <span className="capitalize">{row.original.type}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StorageStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "lastVerifiedAt",
      header: "Last verified",
      cell: ({ row }) => formatDate(row.original.lastVerifiedAt),
    },
    {
      accessorKey: "lastError",
      header: "Last error",
      meta: {
        cellClassName: "max-w-64 truncate text-muted-foreground",
      },
      cell: ({ row }) => row.original.lastError ?? "-",
    },
    {
      id: "actions",
      header: "Actions",
      meta: {
        headerClassName: "text-right",
        cellClassName: "text-right",
      },
      cell: ({ row }) => <div className="flex justify-end"><StorageRowActions storage={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar Telegram storages</CardTitle>
              <CardDescription>
                Verifikasi setiap chat Telegram untuk memastikan bot benar-benar memiliki akses ke
                storage target.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari storage, bot, chat ID"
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
            data={filteredStorages}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada storage Telegram yang tersimpan."
          />
        </CardContent>
      </Card>

      <CreateStorageDialog open={activeDialog === "create"} bots={bots} />
      <EditStorageDialog open={activeDialog === "edit"} bots={bots} storage={editingStorage} />
    </>
  );
}
