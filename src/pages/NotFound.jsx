import { Compass } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Logo from '../components/ui/Logo.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <title>Page not found · SendIT</title>
      <Logo />
      <span className="mt-10 grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Compass className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
        This parcel went astray
      </h1>
      <p className="mt-2 max-w-sm text-slate-500">
        We could not find the page you were looking for.
      </p>
      <Button to="/" className="mt-8">
        Back to home
      </Button>
    </div>
  );
}
