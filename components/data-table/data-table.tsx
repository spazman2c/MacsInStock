"use client";

import { Fragment, type ReactNode } from "react";
import { flexRender, type Row, type Table } from "@tanstack/react-table";
import { columnLabel } from "./column-labels";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableToolbar } from "./data-table-toolbar";

export function DataTable<TData>({
  table,
  label,
  emptyMessage,
  renderSubRow,
}: {
  table: Table<TData>;
  label: string;
  emptyMessage: string;
  renderSubRow?: (row: Row<TData>) => ReactNode;
}) {
  const rows = table.getRowModel().rows;
  return (
    <div className="inventoryTable">
      <DataTableToolbar table={table} />
      {rows.length ? (
        <div className="dataTableShell">
          <table className="dataTable" role="table" aria-label={label}>
            <thead role="rowgroup">
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} role="row">
                  {group.headers.map((header) => {
                    const sort = header.column.getIsSorted();
                    return (
                      <th key={header.id} colSpan={header.colSpan} scope="col" role="columnheader"
                        data-column={header.column.id} aria-sort={sort ? (sort === "asc" ? "ascending" : "descending") : undefined}>
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody role="rowgroup">
              {rows.map((row) => (
                <Fragment key={row.id}>
                  <tr role="row">
                    {row.getVisibleCells().map((cell) => (
                      <td role="cell" key={cell.id} data-column={cell.column.id} data-label={columnLabel(cell.column.id)}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                  {renderSubRow?.(row)}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="empty">{emptyMessage}</p>}
      <DataTablePagination table={table} />
    </div>
  );
}
