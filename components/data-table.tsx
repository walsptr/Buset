"use client";

import * as React from "react";
import type { RowData } from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type Table as TanstackTable,
} from "@tanstack/react-table";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type ColumnMeta = {
  headerClassName?: string;
  cellClassName?: string;
};

type DataTableProps<TData extends RowData> = {
  columns: ColumnDef<TData>[];
  data: TData[];
  emptyMessage: string;
  getRowId?: (originalRow: TData, index: number) => string;
  tableClassName?: string;
  footerClassName?: string;
};

function buildPageItems(table: TanstackTable<RowData>) {
  const pageCount = Math.max(table.getPageCount(), 1);
  const currentPage = table.getState().pagination.pageIndex + 1;
  const items: Array<number | "ellipsis-left" | "ellipsis-right"> = [];

  if (pageCount <= 7) {
    for (let page = 1; page <= pageCount; page += 1) {
      items.push(page);
    }

    return items;
  }

  items.push(1);

  if (currentPage > 3) {
    items.push("ellipsis-left");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(pageCount - 1, currentPage + 1);

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (currentPage < pageCount - 2) {
    items.push("ellipsis-right");
  }

  items.push(pageCount);

  return items;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  emptyMessage,
  getRowId,
  tableClassName,
  footerClassName,
}: Readonly<DataTableProps<TData>>) {
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 15,
  });

  const tableColumns = React.useMemo<ColumnDef<TData>[]>(
    () => [
      {
        id: "select",
        size: 40,
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all rows on current page"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        ),
        meta: {
          headerClassName: "w-12",
          cellClassName: "w-12",
        } satisfies ColumnMeta,
        enableSorting: false,
        enableHiding: false,
      },
      ...columns,
    ],
    [columns]
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getRowId,
    state: {
      pagination,
      rowSelection,
    },
  });

  React.useEffect(() => {
    const pageCount = Math.max(table.getPageCount(), 1);

    if (pagination.pageIndex > pageCount - 1) {
      table.setPageIndex(Math.max(pageCount - 1, 0));
    }
  }, [data.length, pagination.pageIndex, table]);

  const headerGroups = table.getHeaderGroups();
  const rowModel = table.getRowModel();
  const pageCount = Math.max(table.getPageCount(), 1);
  const currentPage = table.getState().pagination.pageIndex + 1;
  const pageItems = buildPageItems(table as TanstackTable<RowData>);
  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <div className="space-y-4">
      <Table className={tableClassName}>
        <TableHeader>
          {headerGroups.map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const meta = (header.column.columnDef.meta ?? {}) as ColumnMeta;

                return (
                  <TableHead
                    key={header.id}
                    className={cn(meta.headerClassName)}
                    style={header.getSize() ? { width: header.getSize() } : undefined}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rowModel.rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount} className="text-center text-muted-foreground">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            rowModel.rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                {row.getVisibleCells().map((cell) => {
                  const meta = (cell.column.columnDef.meta ?? {}) as ColumnMeta;

                  return (
                    <TableCell key={cell.id} className={cn(meta.cellClassName)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <div
        className={cn(
          "flex flex-col gap-3 border-t pt-4 text-sm md:flex-row md:items-center md:justify-between",
          footerClassName
        )}
      >
        <div className="text-muted-foreground">Page {currentPage} from {pageCount}</div>

        <Pagination className="mx-0 w-auto justify-start md:justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                type="button"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              />
            </PaginationItem>

            {pageItems.map((item, index) => (
              <PaginationItem key={`${item}-${index}`}>
                {typeof item === "number" ? (
                  <PaginationLink
                    type="button"
                    isActive={item === currentPage}
                    onClick={() => table.setPageIndex(item - 1)}
                  >
                    {item}
                  </PaginationLink>
                ) : (
                  <PaginationEllipsis />
                )}
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                type="button"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
