"use client";

import type { Table } from "@tanstack/react-table";

const sizes = [15, 25, 50, 100];

export function DataTablePagination<TData>({ table }: { table: Table<TData> }) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const total = table.getFilteredRowModel().rows.length;
  const pageCount = table.getPageCount();
  if (total <= sizes[0]) return null;
  const sizeOptions = new Set([...sizes.filter((size) => size < total), pageSize, total]);

  return (
    <div className="tablePagination">
      <span>{pageIndex * pageSize + 1}–{Math.min((pageIndex + 1) * pageSize, total)} of {total.toLocaleString("en-US")}</span>
      <label>Rows
        <select value={pageSize} onChange={(event) => table.setPageSize(Number(event.target.value))}>
          {[...sizeOptions].sort((a, b) => a - b).map((size) => <option key={size} value={size}>{size === total ? "All" : size}</option>)}
        </select>
      </label>
      <div className="paginationButtons">
        <button type="button" className="secondaryButton" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</button>
        <span>Page {pageIndex + 1} of {pageCount}</span>
        <button type="button" className="secondaryButton" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</button>
      </div>
    </div>
  );
}
