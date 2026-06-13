"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, Search } from "lucide-react";

import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  CreateGroupDialog,
  EditGroupDialog,
  GroupMembersDialog,
  GroupPoliciesDialog,
} from "@/features/groups/components/group-dialogs";
import {
  buildGroupsDialogHref,
  type GroupsDialogType,
} from "@/features/groups/components/groups-dialog-state";
import { GroupRowActions } from "@/features/groups/components/group-row-actions";

type GroupRow = {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
};

type EditableGroup = {
  id: string;
  name: string;
  description: string | null;
};

type SelectedGroup = {
  id: string;
  name: string;
};

type UserOption = {
  id: string;
  email: string;
  username: string;
};

type GroupMember = {
  id: string;
  userId: string;
  email: string;
  username: string;
  fullName: string | null;
  isActive: boolean;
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

export function GroupsTable({
  groups,
  users,
  members,
  policies,
  assignments,
  activeDialog,
  editingGroup,
  selectedGroup,
}: Readonly<{
  groups: GroupRow[];
  users: UserOption[];
  members: GroupMember[];
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
  activeDialog?: GroupsDialogType;
  editingGroup?: EditableGroup;
  selectedGroup?: SelectedGroup;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredGroups = useMemo(
    () =>
      groups.filter((group) =>
        [group.name, group.description ?? ""].some((value) =>
          value.toLowerCase().includes(normalizedQuery)
        )
      ),
    [groups, normalizedQuery]
  );

  function openCreateDialog() {
    router.push(
      buildGroupsDialogHref(pathname, new URLSearchParams(searchParams.toString()), {
        dialog: "create",
      }),
      { scroll: false }
    );
  }

  const columns: ColumnDef<GroupRow>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const group = row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium">{group.name}</span>
            <span className="text-xs text-muted-foreground">
              {group.description ?? "Tanpa deskripsi"}
            </span>
          </div>
        );
      },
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
      cell: ({ row }) => <div className="flex justify-end"><GroupRowActions group={row.original} /></div>,
    },
  ];

  return (
    <>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Daftar groups</CardTitle>
              <CardDescription>
                Group dapat memegang banyak member dan banyak policy sekaligus.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari nama atau deskripsi group"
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
            data={filteredGroups}
            getRowId={(row) => row.id}
            emptyMessage="Belum ada group IAM."
          />
        </CardContent>
      </Card>

      <CreateGroupDialog open={activeDialog === "create"} />
      <EditGroupDialog open={activeDialog === "edit"} group={editingGroup} />
      <GroupMembersDialog
        open={activeDialog === "manage-members"}
        group={selectedGroup}
        users={users}
        members={members}
      />
      <GroupPoliciesDialog
        open={activeDialog === "manage-policies"}
        group={selectedGroup}
        policies={policies}
        assignments={assignments}
      />
    </>
  );
}
