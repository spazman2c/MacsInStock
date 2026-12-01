import { Bell, BellRing, ChevronDown, Search } from "lucide-react";

export function SearchField({ value, onChange, placeholder }: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="searchField">
      <span className="srOnly">Search inventory</span>
      <Search size={18} aria-hidden="true" />
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

export function InventorySelect({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  if (!options.length) return null;
  return (
    <label className="selectLabel">
      {label}
      <span className="selectWrap">
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">All</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </span>
    </label>
  );
}

export function StockAlert({ label, active, onToggle }: { label: string; active: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={`alarmButton ${active ? "active" : ""}`} aria-pressed={active}
      aria-label={`Stock alert for ${label}`} title={active ? "Turn off stock alert" : "Turn on stock alert"} onClick={onToggle}>
      {active ? <BellRing size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
    </button>
  );
}
