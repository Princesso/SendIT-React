import { PackageOpen } from 'lucide-react';

export default function EmptyState({ title, description, action, icon: Icon = PackageOpen }) {
  return (
    <div className="flex flex-col items-center rounded-(--radius-card) border border-dashed border-slate-200 bg-white px-6 py-14 text-center animate-fade-in">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
