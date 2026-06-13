"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CreatePolicyDialog, EditPolicyDialog } from "@/features/policies/components/policy-dialogs";
import {
  buildPoliciesDialogHref,
  type PoliciesDialogType,
} from "@/features/policies/components/policies-dialog-state";
import { PolicyRowActions } from "@/features/policies/components/policy-row-actions";

type PolicyRow = {
  id: string;
  name: string;
  description: string | null;
  statementCount: number;
  createdAt: Date;
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function PoliciesTable({
  policies,
  activeDialog,
  editingPolicy,
}: Readonly<{
  policies: PolicyRow[];
  activeDialog?: PoliciesDialogType;
  editingPolicy?: {
    id: string;
    name: string;
    description: string | null;
    documentText: string;
  };
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredPolicies = useMemo(
    () =>
      policies.filter((policy) =>
        [policy.name, policy.description ?? ""].some((value) =>
          value.toLowerCase().includes(normalizedQuery)
        )
      ),
    [normalizedQuery, policies]
  );

  function openCreateDialog() {
    router.push(
      buildPoliciesDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<PolicyRow>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const policy = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{policy.name}</span>
            <span className="text-xs text-muted-foreground">
              {policy.description ?? "Tanpa deskripsi"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "statementCount",
      header: "Statements",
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
      cell: ({ row }) => <div className="flex justify-end"><PolicyRowActions policy={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar policies</CardTitle>
              <CardDescription>
                Policy menentukan allow atau deny terhadap action dan resource Buset.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari nama atau deskripsi policy"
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
            data={filteredPolicies}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada policy IAM."
          />
        </CardContent>
      </Card>

      <CreatePolicyDialog open={activeDialog === "create"} />
      <EditPolicyDialog open={activeDialog === "edit"} policy={editingPolicy} />
    </>
  );
}
