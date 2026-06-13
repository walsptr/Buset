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
import { CreateUserDialog } from "@/features/users/components/create-user-dialog";
import { DeleteUserDialog } from "@/features/users/components/delete-user-dialog";
import { ResetUserPasswordDialog } from "@/features/users/components/reset-user-password-dialog";
import { UserPolicyDialog } from "@/features/users/components/user-policy-dialog";
import { UsersDialogType, buildUsersDialogHref } from "@/features/users/components/users-dialog-state";
import { UserRowActions } from "@/features/users/components/user-row-actions";

type UserRow = {
  id: string;
  email: string;
  username: string;
  fullName: string | null;
  authProvider: "local" | "supabase";
  isActive: boolean;
  directPolicyCount: number;
  createdAt: Date;
};

type SelectedUserDetails = {
  id: string;
  email: string;
  username: string;
  authProvider: "local" | "supabase";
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

export function UsersTable({
  activeDialog,
  currentUserId,
  users,
  policies,
  assignments,
  selectedUserDetails,
}: Readonly<{
  activeDialog?: UsersDialogType;
  currentUserId: string;
  users: UserRow[];
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
  selectedUserDetails?: SelectedUserDetails;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        if (!normalizedQuery) {
          return true;
        }

        return [user.fullName ?? "", user.username, user.email].some((value) =>
          value.toLowerCase().includes(normalizedQuery)
        );
      }),
    [normalizedQuery, users]
  );

  function openCreateDialog() {
    router.push(
      buildUsersDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      {
        scroll: false,
      }
    );
  }

  const columns: ColumnDef<UserRow>[] = [
    {
      accessorKey: "fullName",
      header: "User",
      cell: ({ row }) => {
        const user = row.original;

        return (
          <div className="flex flex-col gap-1">
            <span className="font-medium">{user.fullName ?? user.username}</span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
            <div>
              <Badge variant="outline">{user.authProvider}</Badge>
            </div>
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
      accessorKey: "directPolicyCount",
      header: "Direct policies",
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
      cell: ({ row }) => <div className="flex justify-end"><UserRowActions user={row.original} currentUserId={currentUserId} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <CardTitle>Daftar users</CardTitle>
            <CardDescription>
              Interactive users dari provider local dan Supabase yang dapat diberi policy langsung.
            </CardDescription>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama, username, atau email"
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
          data={filteredUsers}
          getRowId={(row) => row.id}
          emptyMessage="Belum ada user yang terdaftar."
        />
      </CardContent>
      </Card>

      <CreateUserDialog open={activeDialog === "create"} />
      <ResetUserPasswordDialog
        open={activeDialog === "reset-password"}
        user={selectedUserDetails}
      />
      <UserPolicyDialog
        open={activeDialog === "assign-policy"}
        user={
          selectedUserDetails
            ? {
                id: selectedUserDetails.id,
                email: selectedUserDetails.email,
                username: selectedUserDetails.username,
              }
            : undefined
        }
        policies={policies}
        assignments={assignments}
      />
      <DeleteUserDialog
        open={activeDialog === "delete"}
        user={selectedUserDetails}
        currentUserId={currentUserId}
      />
    </>
  );
}
