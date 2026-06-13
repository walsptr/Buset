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
import { CreateBotDialog, EditBotDialog } from "@/features/bots/components/bot-dialogs";
import { buildBotsDialogHref, type BotsDialogType } from "@/features/bots/components/bots-dialog-state";
import { BotRowActions } from "@/features/bots/components/bot-row-actions";
import { BotStatusBadge } from "@/features/bots/components/bot-status-badge";

type BotRow = {
  id: string;
  name: string;
  username: string | null;
  telegramName: string | null;
  status: string;
  lastVerifiedAt: Date | null;
  lastError: string | null;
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

export function BotsTable({
  bots,
  activeDialog,
  editingBot,
}: Readonly<{
  bots: BotRow[];
  activeDialog?: BotsDialogType;
  editingBot?: { id: string; name: string };
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredBots = useMemo(
    () =>
      bots.filter((bot) =>
        [bot.name, bot.username ?? "", bot.telegramName ?? "", bot.status]
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      ),
    [bots, normalizedQuery]
  );

  function openCreateDialog() {
    router.push(
      buildBotsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<BotRow>[] = [
    {
      accessorKey: "name",
      header: "Bot",
      cell: ({ row }) => {
        const bot = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{bot.name}</span>
            <span className="text-xs text-muted-foreground">{bot.id}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "telegramName",
      header: "Telegram",
      cell: ({ row }) => {
        const bot = row.original;

        return (
          <div className="flex flex-col">
            <span>{bot.telegramName ?? "-"}</span>
            <span className="text-xs text-muted-foreground">
              {bot.username ? `@${bot.username}` : "Belum diverifikasi"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <BotStatusBadge status={row.original.status} />,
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
      cell: ({ row }) => <div className="flex justify-end"><BotRowActions bot={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar bot Telegram</CardTitle>
              <CardDescription>
                Verifikasi token bot sebelum dipakai oleh storage agar status menjadi aktif.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari nama, username, status"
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
            data={filteredBots}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada bot Telegram yang tersimpan."
          />
        </CardContent>
      </Card>

      <CreateBotDialog open={activeDialog === "create"} />
      <EditBotDialog open={activeDialog === "edit"} bot={editingBot} />
    </>
  );
}
