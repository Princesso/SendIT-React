import { Check, MapPin, PackageCheck, X } from 'lucide-react';
import { cn } from '../../lib/cn.js';
import { formatDateTime } from '../../lib/format.js';

function buildSteps(parcel) {
  const steps = [
    {
      title: 'Order placed',
      detail: `Pickup from ${parcel.from}`,
      time: parcel.sentOn,
      state: 'done',
      icon: Check,
    },
  ];
  if (parcel.status === 'canceled') {
    steps.push({
      title: 'Order cancelled',
      detail: 'This delivery will not go ahead.',
      state: 'cancelled',
      icon: X,
    });
    return steps;
  }
  steps.push({
    title: parcel.status === 'delivered' ? 'Was in transit' : 'In transit',
    detail: parcel.currentLocation ? `Last seen at ${parcel.currentLocation}` : 'Awaiting pickup',
    state: parcel.status === 'delivered' ? 'done' : 'current',
    icon: MapPin,
  });
  steps.push({
    title: 'Delivered',
    detail: `To ${parcel.recipient || 'recipient'} at ${parcel.to}`,
    time: parcel.deliveredOn,
    state: parcel.status === 'delivered' ? 'done' : 'upcoming',
    icon: PackageCheck,
  });
  return steps;
}

const dot = {
  done: 'bg-brand-600 text-white',
  current: 'bg-white text-brand-600 ring-4 ring-brand-100 border-2 border-brand-600',
  upcoming: 'bg-slate-100 text-slate-400',
  cancelled: 'bg-rose-100 text-rose-600',
};

export default function TrackingTimeline({ parcel }) {
  const steps = buildSteps(parcel);
  return (
    <ol className="relative space-y-6" aria-label="Delivery progress">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <li key={step.title} className="relative flex gap-4">
            {index < steps.length - 1 && (
              <span
                className={cn(
                  'absolute left-[1.0625rem] top-9 h-[calc(100%-0.5rem)] w-0.5',
                  step.state === 'done' ? 'bg-brand-200' : 'bg-slate-200',
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'relative grid size-9 shrink-0 place-items-center rounded-full',
                dot[step.state],
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="pt-1">
              <p
                className={cn(
                  'font-semibold',
                  step.state === 'upcoming' ? 'text-slate-400' : 'text-slate-900',
                )}
              >
                {step.title}
                {step.state === 'current' && <span className="sr-only"> (current step)</span>}
              </p>
              <p className="text-sm text-slate-500">{step.detail}</p>
              {step.time && (
                <p className="mt-0.5 text-xs text-slate-400">{formatDateTime(step.time)}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
