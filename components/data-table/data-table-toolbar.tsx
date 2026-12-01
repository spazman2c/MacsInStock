"use client";

import type { Table } from "@tanstack/react-table";
import { ArrowDown, ArrowUp } from "lucide-react";
import { columnLabel } from "./column-labels";
import { DataTableViewOptions } from "./data-table-view-options";

export function DataTableToolbar<TData>({ table }: { table: Table<TData> }) {
  const count = table.getFilteredRowModel().rows.length;
  const sort = table.getState().sorting[0];
  const columns = table.getVisibleLeafColumns().filter((column) => column.getCanSort());

  return (
    <div className="tableToolbar">
      <span role="status"><strong>{count.toLocaleString("en-US")}</strong> {count === 1 ? "result" : "results"}</span>
      <div className="tableToolbarActions">
        <div className="mobileSorting">
          <select aria-label="Sort inventory by" value={columns.some((column) => column.id === sort?.id) ? sort?.id : ""}
            onChange={(event) => table.setSorting(event.target.value ? [{ id: event.target.value, desc: false }] : [])}>
            <option value="">Sort by</option>
            {columns.map((column) => <option key={column.id} value={column.id}>{columnLabel(column.id)}</option>)}
          </select>
          {sort ? <button type="button" className="secondaryButton" aria-label={`Sort ${sort.desc ? "ascending" : "descending"}`}
            onClick={() => table.setSorting([{ ...sort, desc: !sort.desc }])}>{sort.desc ? <ArrowDown size={15} /> : <ArrowUp size={15} />}</button> : null}
        </div>
        <DataTableViewOptions table={table} />
      </div>
    </div>
  );
}
