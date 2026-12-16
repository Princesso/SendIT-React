import { Outlet } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Logo from '../ui/Logo.jsx';

const points = [
  'Book a delivery in under a minute',
  'Follow every parcel from pickup to doorstep',
  'Change the destination or cancel while in transit',
];

/** Split-screen layout for login and signup. */
export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-brand-500/40 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-10 size-96 rounded-full bg-accent-500/20 blur-3xl"
          aria-hidden="true"
        />
        <Logo light />
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Deliveries that just
            <br />
            <span className="text-brand-200">keep moving.</span>
          </h2>
          <ul className="mt-8 space-y-4 text-brand-100">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 text-accent-400" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-200/80">Parcel delivery made simple.</p>
      </aside>
      <main className="flex flex-col px-4 py-8 sm:px-8">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md animate-slide-up">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
