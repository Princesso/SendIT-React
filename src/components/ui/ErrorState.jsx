import { AlertTriangle } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-(--radius-card) border border-rose-100 bg-rose-50/60 px-6 py-12 text-center"
    >
      <AlertTriangle className="size-8 text-rose-500" aria-hidden="true" />
      <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-slate-600">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
