"use client";

import { track } from "@vercel/analytics";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { InventorySelect, SearchField, StockAlert } from "@/components/inventory-controls";
import { LastStocked } from "@/components/last-stocked";
import { useStockAlarm } from "@/components/use-stock-alarm";
import type { RefurbishedFilterOptions, RefurbishedMac } from "@/lib/refurbished";
import { observeStock, refurbishedHistoryKey } from "@/lib/stock-history";

type Product = RefurbishedMac & { lastStockedAt?: string };
type RefurbishedResponse = {
  checkedAt: string;
  products: Product[];
  filterOptions: RefurbishedFilterOptions;
  error?: string;
};

const defaultFilters = { model: "", size: "", releaseYear: "", finish: "", memory: "", capacity: "" };
const defaultVisibility = { size: false, releaseYear: false, finish: false, lastStockedAt: false };
const specFields = [
  ["size", "sizes", "Size"],
  ["releaseYear", "releaseYears", "Release year"],
  ["finish", "finishes", "Finish"],
  ["memory", "memory", "Memory"],
  ["capacity", "capacity", "Storage"],
] as const;

export function RefurbishedInventory() {
  const [data, setData] = useState<RefurbishedResponse | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [alerts, setAlerts] = useState<Record<string, boolean>>({});
  const [sorting, setSorting] = useState<SortingState>([{ id: "model", desc: false }]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(defaultVisibility);
  const activeRequest = useRef<AbortController | null>(null);
  const knownIds = useRef<Set<string> | null>(null);
  const playAlarm = useStockAlarm();

  const load = useCallback(async () => {
    if (activeRequest.current) return;
    const request = new AbortController();
    activeRequest.current = request;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/refurbished", { cache: "no-store", signal: request.signal });
      const payload: RefurbishedResponse = await response.json();
      if (request.signal.aborted) return;
      if (!response.ok || payload.error) throw new Error("Apple’s refurbished inventory is temporarily unavailable.");
      const history = observeStock(payload.products.map((product) => ({
        key: refurbishedHistoryKey(product.id), available: true,
      })), payload.checkedAt);
      setData({ ...payload, products: payload.products.map((product) => ({
        ...product, lastStockedAt: history[refurbishedHistoryKey(product.id)],
      })) });
    } catch {
      if (!request.signal.aborted) setError("Apple’s refurbished inventory is temporarily unavailable.");
    } finally {
      if (activeRequest.current === request) {
        activeRequest.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => {
      window.clearInterval(timer);
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [load]);

  useEffect(() => {
    if (!data) return;
    const current = new Set(data.products.map((product) => product.id));
    const previous = knownIds.current;
    if (previous && data.products.some((product) => alerts[product.id] && !previous.has(product.id))) void playAlarm();
    knownIds.current = current;
  }, [alerts, data, playAlarm]);

  const toggleAlert = useCallback((id: string) => {
    if (!alerts[id]) {
      void playAlarm();
      track("Stock Alert Enabled", { inventory: "refurbished" });
    }
    setAlerts((current) => ({ ...current, [id]: !current[id] }));
  }, [alerts, playAlarm]);

  const products = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/[\s,]+/).filter(Boolean);
    return (data?.products ?? []).filter((product) =>
      Object.entries(filters).every(([key, value]) => !value || product[key as keyof typeof filters] === value) &&
      terms.every((term) => product.searchableText.includes(term) || product.title.toLowerCase().includes(term)),
    );
  }, [data, filters, query]);

  const columns = useMemo<ColumnDef<Product>[]>(() => [
    {
      accessorKey: "model",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
      enableHiding: false,
      cell: ({ row: { original: product } }) => (
        <div className="productCell">
          {product.image ? <img src={product.image} width={52} height={40} alt="" loading="lazy" /> : null}
          <a href={product.url} target="_blank" rel="noreferrer" className="tableModel" aria-label={`View ${product.title} on Apple`}
            onClick={() => track("Apple Product Click", { inventory: "refurbished" })}>
            <strong>{product.model}</strong><small>{product.chip || product.title}</small>
          </a>
        </div>
      ),
    },
    {
      accessorKey: "id",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Part number" />,
      cell: ({ row }) => <span className="partNumber">{row.original.id}</span>,
    },
    ...specFields.map(([key, , title]): ColumnDef<Product> => ({
      accessorKey: key,
      header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
      cell: ({ row }) => row.original[key] ?? "—",
    })),
    {
      accessorKey: "price",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
      sortingFn: (a, b) => {
        const price = (row: Product) => Number(row.price?.replace(/[^\d.]/g, "")) || 0;
        return price(a.original) - price(b.original);
      },
      cell: ({ row }) => row.original.price ?? "—",
    },
    {
      accessorKey: "lastStockedAt",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Last stocked" />,
      cell: ({ row }) => <LastStocked at={row.original.lastStockedAt} />,
    },
    {
      id: "status",
      header: "Shipping",
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="tableActions">
          <span className="tableStatus available">Listed to ship</span>
          <StockAlert label={row.original.title} active={Boolean(alerts[row.original.id])} onToggle={() => toggleAlert(row.original.id)} />
        </div>
      ),
    },
  ], [alerts, toggleAlert]);

  const table = useReactTable({
    data: products,
    columns,
    state: { sorting, columnVisibility },
    initialState: { pagination: { pageSize: 15 } },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => row.id,
  });

  function updateFilter(key: keyof typeof defaultFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <>
      <section className="inventorySection" aria-labelledby="refurb-inventory">
        <div className="sectionHeading inventoryHeading">
          <div><h2 id="refurb-inventory">Available to ship</h2><p>{data ? `${data.products.length} listings from the U.S. refurbished store` : "Shipping inventory from Apple’s U.S. store"}</p></div>
          <button className="secondaryButton" type="button" disabled={loading} onClick={() => {
            track("Refurbished Refresh");
            void load();
          }}><RefreshCw size={16} aria-hidden="true" /> {loading ? "Refreshing…" : "Refresh stock"}</button>
        </div>
        <div className="inventoryPanel">
          {error ? <p className="inventoryNotice" role="alert">{error}{data ? " Showing the last successful results." : ""}</p> : null}
          <div className="inventoryTools">
            <SearchField value={query} onChange={setQuery} placeholder="Search model, chip, or specs" />
            <InventorySelect label="Product" value={filters.model} options={data?.filterOptions.models ?? []}
              onChange={(value) => updateFilter("model", value)} />
            {query || Object.values(filters).some(Boolean) ? <button type="button" className="textButton" onClick={() => { setQuery(""); setFilters(defaultFilters); }}>Clear filters</button> : null}
          </div>
          {data ? <details className="specDetails">
            <summary><SlidersHorizontal size={16} aria-hidden="true" /> Filter by specs</summary>
            <div className="filterGrid">
              {specFields.map(([key, option, label]) => (
                <InventorySelect key={key} label={label} options={data.filterOptions[option]} value={filters[key]} onChange={(value) => updateFilter(key, value)} />
              ))}
            </div>
          </details> : null}
          {data ? (
            <DataTable label="Refurbished inventory" table={table}
              emptyMessage={data.products.length ? "No listings match these filters." : "Apple is currently showing no refurbished Mac listings."} />
          ) : <div className="empty" role="status">{loading ? "Loading refurbished listings…" : "Refresh stock to try again."}</div>}
        </div>
        <div className="inventoryFootnote">
          <p>Checks automatically run every minute while this page is open. Last stocked shows the latest time this browser observed a listing. The bell plays a sound when a watched listing returns.</p>
        </div>
      </section>
      <section className="familyNotes">
        <h2>Buying Apple Certified Refurbished</h2>
        <p>This inventory covers Macs and displays listed by Apple. Confirm shipping to your address and the final price at checkout.</p>
        <Link className="sectionLink" href="/guides/apple-certified-refurbished-mac">Read the refurbished Mac guide</Link>
      </section>
    </>
  );
}
