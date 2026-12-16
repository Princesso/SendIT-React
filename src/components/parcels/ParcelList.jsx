import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, MapPin } from 'lucide-react';
import { formatDate, formatWeight, trackingCode } from '../../lib/format.js';
import StatusBadge from '../ui/StatusBadge.jsx';
import Skeleton from '../ui/Skeleton.jsx';

export function ParcelListSkeleton({ rows = 4 }) {
  return (
    <ul className="space-y-3" aria-label="Loading parcels">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="rounded-(--radius-card) bg-white p-5 ring-1 ring-slate-100">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-3 h-3 w-64" />
        </li>
      ))}
    </ul>
  );
}

export default function ParcelList({ parcels, renderActions }) {
  return (
    <ul className="space-y-3">
      {parcels.map((parcel) => (
        <li
          key={parcel.id}
          className="group relative rounded-(--radius-card) bg-white p-4 shadow-(--shadow-card) ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-(--shadow-lift) hover:ring-brand-100 sm:p-5 animate-fade-in"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/parcels/${parcel.id}`}
                  className="font-semibold text-slate-900 after:absolute after:inset-0 after:rounded-(--radius-card) hover:text-brand-700"
                >
                  {parcel.itemName || 'Parcel'}
                </Link>
                <span className="font-mono text-xs text-slate-400">{trackingCode(parcel.id)}</span>
                <StatusBadge status={parcel.status} />
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                <span className="truncate">{parcel.from}</span>
                <ArrowRight className="size-4 shrink-0 text-slate-400" aria-label="to" />
                <span className="truncate font-medium text-slate-800">{parcel.to}</span>
              </p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {parcel.currentLocation || 'Awaiting pickup'}
                </span>
                <span>{formatWeight(parcel.weight, parcel.weightUnit)}</span>
                <span>Sent {formatDate(parcel.sentOn)}</span>
                {parcel.recipient && <span>For {parcel.recipient}</span>}
              </p>
            </div>
            {renderActions ? (
              <div className="relative z-10 flex shrink-0 gap-2">{renderActions(parcel)}</div>
            ) : (
              <ChevronRight
                className="hidden size-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500 sm:block"
                aria-hidden="true"
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
