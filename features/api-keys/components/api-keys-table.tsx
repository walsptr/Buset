"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { KeyRound, Plus, Search } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  CreateApiKeyDialog,
  GeneratePresignedUrlDialog,
} from "@/features/api-keys/components/api-key-dialogs";
import {
  buildApiKeysDialogHref,
  type ApiKeysDialogType,
} from "@/features/api-keys/components/api-keys-dialog-state";
import { ApiKeyRowActions } from "@/features/api-keys/components/api-key-row-actions";

type ApiKeyRow = {
  id: string;
  serviceAccountId: string;
  serviceAccountName: string;
  accessKey: string;
  isActive: boolean;
  serviceAccountIsActive: boolean;
  createdAt: Date;
};

type ServiceAccountOption = {
  id: string;
  name: string;
  isActive: boolean;
};

type GeneratedPresignedUrl = {
  apiKeyId: string;
  accessKey: string;
  method: "PUT" | "GET";
  bucket: string;
  objectKey: string;
  expiresIn: number;
  expiresAt: string;
  url: string;
  curlCommand: string;
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function ApiKeysTable({
  apiKeys,
  serviceAccounts,
  activeDialog,
  generatedPresignedUrl,
}: Readonly<{
  apiKeys: ApiKeyRow[];
  serviceAccounts: ServiceAccountOption[];
  activeDialog?: ApiKeysDialogType;
  generatedPresignedUrl?: GeneratedPresignedUrl;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredApiKeys = useMemo(
    () =>
      apiKeys.filter((apiKey) =>
        [apiKey.accessKey, apiKey.serviceAccountName, apiKey.isActive ? "active" : "inactive"]
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      ),
    [apiKeys, normalizedQuery]
  );

  function openCreateDialog() {
    router.push(
      buildApiKeysDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  function openGenerateDialog() {
    router.push(
      buildApiKeysDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "generate-presigned",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<ApiKeyRow>[] = [
    {
      accessorKey: "accessKey",
      header: "Access key",
      meta: {
        cellClassName: "font-mono text-xs",
      },
    },
    {
      accessorKey: "serviceAccountName",
      header: "Service account",
      cell: ({ row }) => {
        const apiKey = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{apiKey.serviceAccountName}</span>
            <span className="text-xs text-muted-foreground">
              {apiKey.serviceAccountIsActive ? "Service account active" : "Service account inactive"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "default" : "outline"}>
          {row.original.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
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
      cell: ({ row }) => <div className="flex justify-end"><ApiKeyRowActions apiKey={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar API keys</CardTitle>
              <CardDescription>
                Secret key hanya terlihat sekali saat generate. Setelah itu server hanya menyimpan
                verifikator yang aman.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari access key atau service account"
                  className="pl-9"
                />
              </div>
              <Button type="button" variant="outline" onClick={openGenerateDialog}>
                <KeyRound />
                Presigned URL
              </Button>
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
            data={filteredApiKeys}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada API key yang tersimpan."
          />
        </CardContent>
      </Card>

      <CreateApiKeyDialog open={activeDialog === "create"} serviceAccounts={serviceAccounts} />
      <GeneratePresignedUrlDialog
        open={activeDialog === "generate-presigned"}
        apiKeys={apiKeys}
        generatedPresignedUrl={generatedPresignedUrl}
      />
    </>
  );
}
