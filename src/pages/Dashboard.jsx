import { useState } from 'react';
import { PackagePlus, SearchX } from 'lucide-react';
import { useAuth } from '../auth/useAuth.js';
import { useParcels } from '../hooks/useParcels.js';
import { greeting } from '../lib/format.js';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';
import StatsCards from '../components/parcels/StatsCards.jsx';
import ParcelFilters from '../components/parcels/ParcelFilters.jsx';
import { filterParcels } from '../lib/parcelFilters.js';
import ParcelList, { ParcelListSkeleton } from '../components/parcels/ParcelList.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: parcels = [], isPending, isError, error, refetch } = useParcels();
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [hour] = useState(() => new Date().getHours());
  const visible = filterParcels(parcels, { status, query });

  return (
    <>
      <title>Dashboard · SendIT</title>
      <PageHeader
        eyebrow="Dashboard"
        title={`${greeting(hour)}${user?.name ? `, ${user.name}` : ''}`}
        description="Here is what is happening with your deliveries."
        actions={
          <Button to="/parcels/new">
            <PackagePlus className="size-4" aria-hidden="true" />
            New delivery
          </Button>
        }
      />
      <StatsCards parcels={parcels} loading={isPending} />
      <section className="mt-10" aria-labelledby="orders-title">
        <h2 id="orders-title" className="mb-4 text-lg font-semibold text-slate-900">
          Your orders
        </h2>
        {isError ? (
          <ErrorState
            title="Could not load your parcels"
            message={error.message}
            onRetry={refetch}
          />
        ) : isPending ? (
          <ParcelListSkeleton />
        ) : parcels.length === 0 ? (
          <EmptyState
            title="No deliveries yet"
            description="Book your first delivery and it will show up here, ready to track."
            action={<Button to="/parcels/new">Book a delivery</Button>}
          />
        ) : (
          <div className="space-y-4">
            <ParcelFilters
              status={status}
              onStatusChange={setStatus}
              query={query}
              onQueryChange={setQuery}
            />
            {visible.length ? (
              <ParcelList parcels={visible} />
            ) : (
              <EmptyState
                icon={SearchX}
                title="No matching parcels"
                description="Try a different filter or search term."
              />
            )}
          </div>
        )}
      </section>
    </>
  );
}
