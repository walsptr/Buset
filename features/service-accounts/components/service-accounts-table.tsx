"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  CreateServiceAccountDialog,
  EditServiceAccountDialog,
  ServiceAccountPoliciesDialog,
} from "@/features/service-accounts/components/service-account-dialogs";
import {
  buildServiceAccountsDialogHref,
  type ServiceAccountsDialogType,
} from "@/features/service-accounts/components/service-accounts-dialog-state";
import { ServiceAccountRowActions } from "@/features/service-accounts/components/service-account-row-actions";

type ServiceAccountRow = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
};

type EditableServiceAccount = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
};

type SelectedServiceAccount = {
  id: string;
  name: string;
};

type PolicyOption = {
  id: string;
  name: string;
};

type PolicyAssignment = {
  id: string;
  policyId: string;
  policyName: string;
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function ServiceAccountsTable({
  serviceAccounts,
  activeDialog,
  editingServiceAccount,
  selectedServiceAccount,
  policies,
  assignments,
}: Readonly<{
  serviceAccounts: ServiceAccountRow[];
  activeDialog?: ServiceAccountsDialogType;
  editingServiceAccount?: EditableServiceAccount;
  selectedServiceAccount?: SelectedServiceAccount;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredServiceAccounts = useMemo(
    () =>
      serviceAccounts.filter((serviceAccount) =>
        [serviceAccount.name, serviceAccount.description ?? "", serviceAccount.isActive ? "active" : "inactive"]
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      ),
    [normalizedQuery, serviceAccounts]
  );

  function openCreateDialog() {
    router.push(
      buildServiceAccountsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<ServiceAccountRow>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const serviceAccount = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{serviceAccount.name}</span>
            <span className="text-xs text-muted-foreground">
              {serviceAccount.description ?? "Tanpa deskripsi"}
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
      cell: ({ row }) => <div className="flex justify-end"><ServiceAccountRowActions serviceAccount={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar service accounts</CardTitle>
              <CardDescription>
                Provisioning identitas non-interaktif untuk S3 API dan integrasi eksternal.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari nama, deskripsi, status"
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
            data={filteredServiceAccounts}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada service account yang tersimpan."
          />
        </CardContent>
      </Card>

      <CreateServiceAccountDialog open={activeDialog === "create"} />
      <EditServiceAccountDialog
        open={activeDialog === "edit"}
        serviceAccount={editingServiceAccount}
      />
      <ServiceAccountPoliciesDialog
        open={activeDialog === "manage-policies"}
        serviceAccount={selectedServiceAccount}
        policies={policies}
        assignments={assignments}
      />
    </>
  );
}
