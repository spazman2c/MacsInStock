"use client";

import { track } from "@vercel/analytics";
import { CalendarClock, ChevronDown, MapPin, SlidersHorizontal } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type ColumnDef,
  type Row,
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
import type { CatalogListing, FilterOptions, InventoryCatalog, MacFamily, ModelFilters, StoreAvailability } from "@/lib/apple";
import { normalizeZip, productFamilies, productImage } from "@/lib/catalog";
import { observeStock, pickupHistoryKey } from "@/lib/stock-history";

type PickupModel = CatalogListing & { stores: StoreAvailability[]; lastStockedAt?: string };
type PickupResponse = Omit<InventoryCatalog, "models"> & {
  zip: string;
  checkedAt: string;
  availabilityError?: string;
  models: PickupModel[];
};
type PickupStatus = "Pickup today" | "Pickup later" | "Unavailable nearby" | "Pickup unknown" | "Check ZIP" | "Custom order";
type InventoryRow = CatalogListing & {
  stores: StoreAvailability[];
  lastStockedAt?: string;
  status: PickupStatus;
  alertKey?: string;
};

const PICKUP_STATUS: Record<PickupStatus, { rank: number; color: string }> = {
  "Pickup today": { rank: 0, color: "available" },
  "Pickup later": { rank: 1, color: "later" },
  "Check ZIP": { rank: 2, color: "neutral" },
  "Unavailable nearby": { rank: 3, color: "neutral" },
  "Pickup unknown": { rank: 4, color: "unknown" },
  "Custom order": { rank: 5, color: "custom" },
};
const SAVED_ZIP_KEY = "macs-in-stock:saved-zip";
const REFRESH_SECONDS = 60;
const defaultVisibility = { cores: false, carrier: false, lastStockedAt: false, finish: false, price: false };
const specFields: [keyof ModelFilters, keyof FilterOptions, string][] = [
  ["chip", "chips", "Chip"],
  ["memory", "memory", "Memory"],
  ["storage", "storage", "Storage"],
  ["finish", "finishes", "Finish"],
  ["size", "sizes", "Size"],
  ["display", "displays", "Display"],
  ["cpuGpu", "cpuGpu", "CPU / GPU"],
  ["carrier", "carriers", "Carrier"],
];

function getStatus(model: CatalogListing, stores: StoreAvailability[], checked: boolean): PickupStatus {
  if (!model.checkable) return "Custom order";
  if (!checked) return "Check ZIP";
  if (stores.some((store) => store.availableToday)) return "Pickup today";
  if (stores.some((store) => store.pickupDisplay === "ships-to-store")) return "Pickup later";
  if (stores.length) return "Unavailable nearby";
  return "Pickup unknown";
}

export function PickupInventory({ initialCatalog, family }: { initialCatalog: InventoryCatalog | null; family?: MacFamily }) {
  const [catalog, setCatalog] = useState(initialCatalog);
  const [catalogError, setCatalogError] = useState("");
  const [data, setData] = useState<PickupResponse | null>(null);
  const [zip, setZip] = useState("");
  const [savedZip, setSavedZip] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<MacFamily | "">(family ?? "");
  const [specs, setSpecs] = useState<ModelFilters>({});
  const [todayOnly, setTodayOnly] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([{ id: "status", desc: false }]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(defaultVisibility);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [alerts, setAlerts] = useState<Record<string, boolean>>({});
  const activeRequest = useRef<AbortController | null>(null);
  const previousStock = useRef(new Map<string, boolean>());
  const playAlarm = useStockAlarm();
  const slug = productFamilies.find((product) => product.name === family)?.slug;
  const familyQuery = slug ? `&family=${slug}` : "";

  const loadCatalog = useCallback(async (signal?: AbortSignal) => {
    setCatalogError("");
    try {
      const response = await fetch(`/api/catalog?${familyQuery.slice(1)}`, { signal });
      if (!response.ok) throw new Error("Catalog unavailable");
      const payload: InventoryCatalog = await response.json();
      setCatalog(payload);
    } catch {
      if (!signal?.aborted) setCatalogError("Apple’s catalog is temporarily unavailable.");
    }
  }, [familyQuery]);

  const runSearch = useCallback(async (value: string, source: "manual" | "saved" | "automatic") => {
    const lookupZip = normalizeZip(value);
    if (!lookupZip) {
      setLookupError("Enter a valid U.S. ZIP code.");
      return;
    }
    if (source === "automatic" && activeRequest.current) return;
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setLoading(true);
    setLookupError("");

    try {
      const response = await fetch(`/api/search?zip=${lookupZip}${familyQuery}`, { cache: "no-store", signal: request.signal });
      const payload = (await response.json()) as PickupResponse & { error?: string };
      if (request.signal.aborted) return;
      if (!response.ok) throw new Error(payload.error ?? "Pickup check failed.");
      const history = observeStock(payload.models.flatMap((model) => model.stores.length && model.partNumber ? [{
        key: pickupHistoryKey(lookupZip, model.partNumber),
        available: model.stores.some((store) => store.availableToday),
      }] : []), payload.checkedAt);
      setData({ ...payload, models: payload.models.map((model) => ({
        ...model,
        lastStockedAt: model.partNumber ? history[pickupHistoryKey(lookupZip, model.partNumber)] : undefined,
      })) });
      setCatalogError("");
      if (source === "manual") {
        const hasQuotes = payload.models.some((model) => model.stores.length > 0);
        const incomplete = Boolean(payload.availabilityError || payload.missingFamilies.length);
        const outcome = hasQuotes ? (incomplete ? "partial" : "quotes_returned") : "no_quotes";
        track("Pickup Check", { family: slug ?? "all", outcome });
      }
    } catch (error) {
      if (!request.signal.aborted) {
        setLookupError(error instanceof Error ? error.message : "Pickup check failed.");
        if (source === "manual") track("Pickup Check", { family: slug ?? "all", outcome: "failed" });
      }
    } finally {
      if (activeRequest.current === request) {
        activeRequest.current = null;
        setLoading(false);
      }
    }
  }, [familyQuery, slug]);

  useEffect(() => {
    const request = new AbortController();
    if (!initialCatalog || initialCatalog.missingFamilies.length) void loadCatalog(request.signal);
    let stored: string | undefined;
    try {
      stored = normalizeZip(window.localStorage.getItem(SAVED_ZIP_KEY) ?? "");
    } catch {
      // Pickup searches still work if browser storage is unavailable.
    }
    if (stored) {
      setSavedZip(stored);
      setAutoRefresh(true);
      setZip(stored);
      void runSearch(stored, "saved");
    }
    return () => {
      request.abort();
      activeRequest.current?.abort();
    };
  }, [initialCatalog, loadCatalog, runSearch]);

  useEffect(() => {
    if (!autoRefresh || !savedZip || normalizeZip(zip) !== savedZip) return;
    const timer = window.setInterval(() => void runSearch(savedZip, "automatic"), REFRESH_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, runSearch, savedZip, zip]);

  useEffect(() => {
    if (!data) return;
    let shouldPlay = false;
    for (const model of data.models) {
      if (!model.partNumber || !model.stores.length) continue;
      const key = pickupHistoryKey(data.zip, model.partNumber);
      const available = model.stores.some((store) => store.availableToday);
      if (alerts[key] && available && previousStock.current.get(key) === false) shouldPlay = true;
      previousStock.current.set(key, available);
    }
    if (shouldPlay) void playAlarm();
  }, [alerts, data, playAlarm]);

  function submitZip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeZip(zip);
    if (normalized) setZip(normalized);
    void runSearch(zip, "manual");
  }

  function toggleAutoRefresh() {
    const normalized = normalizeZip(zip);
    if (autoRefresh && normalized === savedZip) {
      try {
        window.localStorage.removeItem(SAVED_ZIP_KEY);
      } catch {
        // The current tab can still stop refreshing.
      }
      setAutoRefresh(false);
      setSavedZip("");
      return;
    }
    if (!normalized) return;
    try {
      window.localStorage.setItem(SAVED_ZIP_KEY, normalized);
    } catch {
      // Auto-refresh still works for the current tab.
    }
    setSavedZip(normalized);
    setZip(normalized);
    setAutoRefresh(true);
    track("Pickup Auto-Refresh Enabled", { family: slug ?? "all" });
    if (data?.zip !== normalized) void runSearch(normalized, "saved");
  }

  const toggleAlert = useCallback((key: string, available: boolean) => {
    if (!alerts[key]) {
      void playAlarm(available);
      track("Stock Alert Enabled", { inventory: "pickup" });
    }
    setAlerts((current) => ({ ...current, [key]: !current[key] }));
  }, [alerts, playAlarm]);

  // Keep already browsable families visible if a later pickup request only returns a partial catalog.
  const source = data ?? catalog;
  const missingFamilies = source?.missingFamilies ?? [];
  const rows = useMemo<InventoryRow[]>(() => {
    const checked = new Map(data?.models.map((item) => [item.id, item]));
    const missing = new Set(data?.missingFamilies);
    const models = data ? [...data.models, ...(catalog?.models.filter((model) => missing.has(model.family)) ?? [])] : catalog?.models ?? [];
    return models.map((model) => {
      const match = checked.get(model.id);
      const stores = match?.stores ?? [];
      return {
        ...model,
        stores,
        lastStockedAt: match?.lastStockedAt,
        status: getStatus(model, stores, Boolean(data)),
        alertKey: data && model.partNumber ? pickupHistoryKey(data.zip, model.partNumber) : undefined,
      };
    });
  }, [catalog, data]);

  const filteredRows = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
    return rows.filter((model) => {
      const aliases = model.family === "MacBook Pro PROLED" ? "oled xdr touchscreen" : "";
      const text = [model.title, model.partNumber, aliases].join(" ").toLowerCase();
      return (
        (!selectedFamily || model.family === selectedFamily) &&
        (!todayOnly || model.status === "Pickup today") &&
        Object.entries(specs).every(([key, value]) => !value || model.filters[key as keyof ModelFilters] === value) &&
        tokens.every((token) => text.includes(token))
      );
    });
  }, [query, rows, selectedFamily, specs, todayOnly]);

  const availableSkuCount = useMemo(() => new Set(rows
    .filter((model) => model.status === "Pickup today")
    .map((model) => model.partNumber)).size, [rows]);
  const storeCount = useMemo(() => new Set(rows.flatMap((model) => model.stores.map((store) => store.storeName))).size, [rows]);

  const columns = useMemo<ColumnDef<InventoryRow>[]>(() => [
    {
      accessorKey: "family",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
      enableHiding: false,
      cell: ({ row: { original: model } }) => {
        const product = productFamilies.find((item) => item.name === model.family);
        const detail = [model.filters.size, model.filters.display, model.filters.finish, model.filters.carrier].filter(Boolean).join(" · ");
        return (
          <div className="productCell">
            {product ? <img src={productImage(product.slug)} alt="" width={52} height={40} loading="lazy" /> : null}
            <a href={model.buyUrl} target="_blank" rel="noreferrer" className="tableModel" aria-label={`View ${model.title} on Apple`}
              onClick={() => track("Apple Product Click", { inventory: "pickup", family: model.family })}>
              <strong>{model.family}</strong>
              {detail ? <small>{detail}</small> : null}
            </a>
          </div>
        );
      },
    },
    {
      accessorKey: "partNumber",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Part number" />,
      cell: ({ row }) => <span className="partNumber">{row.original.partNumber ?? "Custom build"}</span>,
    },
    ...([
      ["chip", "chip", "Chip"],
      ["cores", "cpuGpu", "CPU / GPU"],
      ["memory", "memory", "Memory"],
      ["storage", "storage", "Storage"],
      ["finish", "finish", "Finish"],
      ["carrier", "carrier", "Carrier"],
    ] as const).map(([id, key, title]): ColumnDef<InventoryRow> => ({
      id,
      accessorFn: (model) => model.filters[key],
      header: ({ column }) => <DataTableColumnHeader column={column} title={title} />,
      cell: ({ row }) => row.original.filters[key] ?? "—",
    })),
    {
      id: "price",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
      accessorFn: (model) => model.price ? Number(model.price.replace(/[^\d.]/g, "")) : undefined,
      cell: ({ row }) => row.original.price ?? "—",
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Pickup status" />,
      enableHiding: false,
      sortingFn: (a, b) => PICKUP_STATUS[a.original.status].rank - PICKUP_STATUS[b.original.status].rank,
      cell: ({ row }) => <span className={`tableStatus ${PICKUP_STATUS[row.original.status].color}`}>{row.original.status}</span>,
    },
    {
      accessorKey: "lastStockedAt",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Last stocked" />,
      cell: ({ row }) => <LastStocked at={row.original.lastStockedAt} tracked={row.original.checkable} />,
    },
    {
      id: "locations",
      header: "Stores",
      enableSorting: false,
      cell: ({ row: { original: model } }) => (
        <div className="tableActions">
          {model.stores.length ? (
            <button className="locationButton" type="button" aria-expanded={Boolean(expanded[model.id])}
              onClick={() => setExpanded((current) => ({ ...current, [model.id]: !current[model.id] }))}>
              {model.stores.length} stores <ChevronDown size={14} aria-hidden="true" />
            </button>
          ) : <span className="tableDash">—</span>}
          {model.alertKey ? (
            <StockAlert label={model.title} active={Boolean(alerts[model.alertKey])}
              onToggle={() => { if (model.alertKey) toggleAlert(model.alertKey, model.status === "Pickup today"); }} />
          ) : null}
        </div>
      ),
    },
  ], [alerts, expanded, toggleAlert]);

  const table = useReactTable({
    data: filteredRows,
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

  function renderStores({ original: model, ...row }: Row<InventoryRow>) {
    if (!expanded[model.id] || !model.stores.length) return null;
    return (
      <tr className="locationRow">
        <td colSpan={row.getVisibleCells().length}>
          <ul className="locationList">
            {model.stores.map((store) => (
              <li key={store.storeName}>
                <div><strong>{store.storeName}</strong><span>{[store.city, store.state].filter(Boolean).join(", ")}{store.distance ? ` · ${store.distance}` : ""}</span>
                {store.address ? <span>{store.address}</span> : null}</div>
                <span className={store.availableToday ? "quoteToday" : undefined}>{store.quote}</span>
              </li>
            ))}
          </ul>
        </td>
      </tr>
    );
  }

  const refreshingZip = autoRefresh && Boolean(savedZip) && savedZip === normalizeZip(zip);
  const activeFilters = Boolean(query || todayOnly || (!family && selectedFamily) || Object.values(specs).some(Boolean));
  const filterChoices = specFields.map(([key, option, label]) => {
    const values = source?.filterOptions[option];
    const choices = Array.isArray(values) ? [] : selectedFamily ? values?.[selectedFamily] ?? [] : [...new Set(Object.values(values ?? {}).flat())];
    return { key, label, choices };
  });

  return (
    <section id="inventory" className="inventorySection" aria-labelledby="inventory-heading">
      <div className="sectionHeading inventoryHeading">
        <div><h2 id="inventory-heading">{family ? "Configurations" : "New Apple inventory"}</h2>
          <p>{data ? `Pickup results for ${data.zip}` : "Explore configurations and check local pickup."}</p>
        </div>
        {data && storeCount ? <div className="inventorySummary"><span><b>{availableSkuCount}</b> ready today</span><span><b>{storeCount}</b> stores checked</span></div> : null}
      </div>

      <div className="inventoryPanel">
        <form className="pickupBar" onSubmit={submitZip}>
          <div className="pickupLabel"><span className="locationMark"><MapPin size={19} aria-hidden="true" /></span><div><strong>Local pickup</strong><span>{data?.zip ? `Last checked ${data.zip}` : "U.S. Apple Stores"}</span></div></div>
          <div className="zipActions">
            <label className="srOnly" htmlFor="zip">U.S. ZIP code</label>
            <input id="zip" autoComplete="postal-code" inputMode="numeric" maxLength={10} placeholder="ZIP code" required value={zip}
              onChange={(event) => setZip(event.target.value.replace(/[^\d -]/g, "").slice(0, 10))} />
            <button type="submit" disabled={loading}>{loading ? "Checking…" : "Check stock"}</button>
          </div>
          <label className="checkLabel"><input type="checkbox" checked={refreshingZip} disabled={!normalizeZip(zip)} onChange={toggleAutoRefresh} /> Save ZIP &amp; auto-refresh</label>
        </form>
        {lookupError ? <p className="inventoryNotice" role="alert">{lookupError}{data ? ` Showing the last results for ${data.zip}.` : ""}</p> : null}
        {data?.availabilityError ? <p className="inventoryNotice" role="status">{data.availabilityError}</p> : null}
        {missingFamilies.length ? <p className="inventoryNotice">Apple’s current catalog could not be loaded for {missingFamilies.join(", ")}.</p> : null}

        <div className="inventoryTools">
          <SearchField value={query} onChange={setQuery} placeholder="Search model, part number, or specs" />
          {!family ? <InventorySelect label="Product" value={selectedFamily} options={productFamilies.map((product) => product.name)}
            onChange={(value) => { setSelectedFamily(value as MacFamily | ""); setSpecs({}); }} /> : null}
          <label className="checkLabel todayFilter"><input type="checkbox" checked={todayOnly} disabled={!data} onChange={(event) => setTodayOnly(event.target.checked)} /> Pickup today</label>
          {activeFilters ? <button type="button" className="textButton" onClick={() => { setQuery(""); setTodayOnly(false); setSpecs({}); setSelectedFamily(family ?? ""); }}>Clear filters</button> : null}
        </div>
        {filterChoices.some(({ choices }) => choices.length) ? (
          <details className="specDetails">
            <summary><SlidersHorizontal size={16} aria-hidden="true" /> Filter by specs <ChevronDown size={15} aria-hidden="true" /></summary>
            <div className="filterGrid">
              {filterChoices.map(({ key, label, choices }) => (
                <InventorySelect key={key} label={label} options={choices} value={specs[key] ?? ""}
                  onChange={(value) => setSpecs((current) => ({ ...current, [key]: value }))} />
              ))}
            </div>
          </details>
        ) : null}

        {source ? (
          <DataTable label="Pickup inventory" table={table} renderSubRow={renderStores}
            emptyMessage="No configurations match these filters." />
        ) : (
          <div className="empty" role="status">
            <h3>{catalogError || "Loading Apple’s catalog…"}</h3>
            {catalogError ? <button type="button" onClick={() => void loadCatalog()}>Reload inventory</button> : null}
          </div>
        )}
      </div>
      <div className="inventoryFootnote">
        <CalendarClock size={17} aria-hidden="true" />
        <p>{refreshingZip ? `Checking ${savedZip} every minute while this page is open. ` : ""}
          Last stocked is the latest same-day pickup observed in this browser for a part number and ZIP.
          Stock alerts sound while this page is open.</p>
      </div>
    </section>
  );
}
