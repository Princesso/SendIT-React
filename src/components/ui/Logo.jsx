import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn.js';

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-brand-600" />
      <path
        d="M8 12.5 16 8l8 4.5v9L16 26l-8-4.5z"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8 12.5 16 17l8-4.5M16 17v9"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 rounded-lg" aria-label="SendIT home">
      <LogoMark />
      <span
        className={cn('text-lg font-bold tracking-tight', light ? 'text-white' : 'text-slate-900')}
      >
        Send<span className={light ? 'text-brand-200' : 'text-brand-600'}>IT</span>
      </span>
    </Link>
  );
}
