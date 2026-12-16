import { CheckCircle2, Package, Truck, XCircle } from 'lucide-react';
import Card from '../ui/Card.jsx';
import Skeleton from '../ui/Skeleton.jsx';

export function countByStatus(parcels = []) {
  return parcels.reduce(
    (acc, p) => ({ ...acc, total: acc.total + 1, [p.status]: (acc[p.status] ?? 0) + 1 }),
    { total: 0, pending: 0, delivered: 0, canceled: 0 },
  );
}

const cards = [
  { key: 'total', label: 'All orders', icon: Package, tone: 'bg-brand-50 text-brand-600' },
  { key: 'pending', label: 'In transit', icon: Truck, tone: 'bg-amber-50 text-amber-600' },
  {
    key: 'delivered',
    label: 'Delivered',
    icon: CheckCircle2,
    tone: 'bg-emerald-50 text-emerald-600',
  },
  { key: 'canceled', label: 'Cancelled', icon: XCircle, tone: 'bg-slate-100 text-slate-500' },
];

export default function StatsCards({ parcels, loading }) {
  const counts = countByStatus(parcels);
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, tone }) => (
        <Card key={key} className="flex items-center gap-4 p-4 sm:p-5">
          <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <dt className="text-xs font-medium text-slate-500 sm:text-sm">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums text-slate-900">
              {loading ? <Skeleton className="mt-1 h-7 w-10" /> : counts[key]}
            </dd>
          </div>
        </Card>
      ))}
    </dl>
  );
}
