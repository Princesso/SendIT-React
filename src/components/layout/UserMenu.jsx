import { LogOut } from 'lucide-react';
import { useAuth } from '../../auth/useAuth.js';
import { initials } from '../../lib/format.js';

export default function UserMenu({ onLogout }) {
  const { user, isAdmin } = useAuth();
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold text-slate-900">{user?.name || 'Account'}</p>
        <p className="text-xs text-slate-500">{isAdmin ? 'Administrator' : user?.email}</p>
      </div>
      <span
        className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-semibold text-white"
        aria-hidden="true"
      >
        {initials(user?.name)}
      </span>
      <button
        type="button"
        onClick={onLogout}
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        aria-label="Log out"
        title="Log out"
      >
        <LogOut className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
