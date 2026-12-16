import { Search } from 'lucide-react';
import { cn } from '../../lib/cn.js';

export const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'canceled', label: 'Cancelled' },
];

export function filterParcels(parcels = [], { status = 'all', query = '' }) {
  const q = query.trim().toLowerCase();
  return parcels.filter((p) => {
    if (status !== 'all' && p.status !== status) return false;
    if (!q) return true;
    return [p.itemName, p.recipient, p.from, p.to, p.currentLocation, String(p.id)]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

export default function ParcelFilters({ status, onStatusChange, query, onQueryChange }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Filter by status"
        className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={status === filter.value}
            onClick={() => onStatusChange(filter.value)}
            className={cn(
              'whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition',
              status === filter.value
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
      <label className="relative block sm:w-72">
        <span className="sr-only">Search parcels</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search item, place or ID"
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
        />
      </label>
    </div>
  );
}
