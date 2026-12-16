import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock3,
  MapPinned,
  PackagePlus,
  Route,
  ShieldCheck,
  Truck,
  Undo2,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth.js';
import Button from '../components/ui/Button.jsx';
import Logo from '../components/ui/Logo.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import Footer from '../components/layout/Footer.jsx';

const features = [
  {
    icon: PackagePlus,
    title: 'Book in a minute',
    text: 'Tell us what you are sending, where from and where to. That is it.',
  },
  {
    icon: MapPinned,
    title: 'Track every step',
    text: 'See where your parcel is and when its status changes.',
  },
  {
    icon: Route,
    title: 'Reroute on the go',
    text: 'Plans changed? Update the destination while it is still in transit.',
  },
  {
    icon: Undo2,
    title: 'Cancel anytime',
    text: 'Cancel a pending delivery in two clicks, no phone calls.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    text: 'Your account and orders are protected with token-based auth.',
  },
  {
    icon: Truck,
    title: 'Ops dashboard',
    text: 'Admins update locations and mark deliveries from one console.',
  },
];

const steps = [
  { title: 'Create an account', text: 'Sign up with your email in seconds.' },
  { title: 'Book a delivery', text: 'Add the item, weight, pickup and destination.' },
  { title: 'Track to the door', text: 'Follow progress until it is delivered.' },
];

function PreviewCard() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div
        className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-brand-400/40 to-accent-400/30 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative rounded-3xl bg-white p-6 text-slate-900 shadow-2xl ring-1 ring-white/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">SIT-00042</p>
            <p className="font-semibold">Birthday gift box</p>
          </div>
          <StatusBadge status="pending" />
        </div>
        <ol className="mt-6 space-y-4 text-sm">
          {[
            ['Picked up', 'Yaba, Lagos', 'bg-brand-600'],
            ['In transit', 'Ibadan sorting hub', 'bg-brand-600 ring-4 ring-brand-100'],
            ['Arriving', 'Wuse II, Abuja', 'bg-slate-200'],
          ].map(([title, place, tone]) => (
            <li key={title} className="flex items-center gap-3">
              <span className={`size-3 rounded-full ${tone}`} aria-hidden="true" />
              <span className="font-medium">{title}</span>
              <span className="ml-auto text-slate-500">{place}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          <Clock3 className="size-4 text-brand-600" aria-hidden="true" />
          Updated a few minutes ago
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated, isAdmin } = useAuth();
  const home = isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="flex min-h-dvh flex-col">
      <title>SendIT · Parcel delivery made simple</title>
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-600),transparent_55%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,color-mix(in_oklch,var(--color-accent-500)_25%,transparent),transparent_50%)]"
          aria-hidden="true"
        />
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Logo light />
          <nav aria-label="Account" className="flex items-center gap-2">
            {isAuthenticated ? (
              <Button to={home} variant="light" size="sm">
                Go to dashboard
              </Button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-100 hover:text-white"
                >
                  Log in
                </Link>
                <Button to="/signup" variant="light" size="sm">
                  Get started
                </Button>
              </>
            )}
          </nav>
        </header>
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-24 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
          <div className="animate-slide-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-white/15">
              <span className="size-1.5 rounded-full bg-accent-400" aria-hidden="true" />
              Courier deliveries, tracked end to end
            </p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Send parcels.
              <br />
              <span className="bg-gradient-to-r from-brand-200 to-accent-400 bg-clip-text text-transparent">
                Track every step.
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-brand-100/90">
              SendIT lets you book a courier, follow your parcel in real time, change where it is
              going and cancel if plans change, all from one simple dashboard.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button to={isAuthenticated ? '/parcels/new' : '/signup'} variant="light" size="lg">
                Book a delivery
                <ArrowRight className="size-5" aria-hidden="true" />
              </Button>
              <Button
                to={isAuthenticated ? home : '/login'}
                size="lg"
                className="bg-white/10 ring-1 ring-white/20 hover:bg-white/20"
              >
                Track a parcel
              </Button>
            </div>
          </div>
          <PreviewCard />
        </div>
      </section>

      <section
        className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6"
        aria-labelledby="features-title"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
            Why SendIT
          </p>
          <h2 id="features-title" className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Everything you need to get it there
          </h2>
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="rounded-(--radius-card) bg-white p-6 shadow-(--shadow-card) ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-(--shadow-lift)"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-slate-200/70 bg-white" aria-labelledby="how-title">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 id="how-title" className="text-3xl font-bold tracking-tight text-slate-900">
            How it works
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-center text-white shadow-(--shadow-lift)">
          <h2 className="text-3xl font-bold tracking-tight">Ready to send your first parcel?</h2>
          <p className="mx-auto mt-3 max-w-md text-brand-100">
            Create a free account and book a delivery in under a minute.
          </p>
          <Button
            to={isAuthenticated ? '/parcels/new' : '/signup'}
            variant="light"
            size="lg"
            className="mt-8"
          >
            {isAuthenticated ? 'Book a delivery' : 'Create your account'}
          </Button>
        </div>
      </section>
      <div className="mt-auto">
        <Footer />
      </div>
    </div>
  );
}
