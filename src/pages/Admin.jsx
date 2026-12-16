import { useState } from 'react';
import { MapPin, PackageCheck, SearchX } from 'lucide-react';
import { useParcels } from '../hooks/useParcels.js';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';
import StatsCards from '../components/parcels/StatsCards.jsx';
import ParcelFilters from '../components/parcels/ParcelFilters.jsx';
import { filterParcels } from '../lib/parcelFilters.js';
import ParcelList, { ParcelListSkeleton } from '../components/parcels/ParcelList.jsx';
import UpdateLocationDialog from '../components/parcels/UpdateLocationDialog.jsx';
import MarkDeliveredDialog from '../components/parcels/MarkDeliveredDialog.jsx';

export default function Admin() {
  const { data: parcels = [], isPending, isError, error, refetch } = useParcels();
  const [status, setStatus] = useState('pending');
  const [query, setQuery] = useState('');
  const [action, setAction] = useState(null);
  const visible = filterParcels(parcels, { status, query });
  const close = () => setAction(null);

  return (
    <>
      <title>Admin console · SendIT</title>
      <PageHeader
        eyebrow="Operations"
        title="Admin console"
        description="Update where parcels are and confirm deliveries."
      />
      <StatsCards parcels={parcels} loading={isPending} />
      <section className="mt-10 space-y-4" aria-labelledby="all-orders">
        <h2 id="all-orders" className="text-lg font-semibold text-slate-900">
          All orders
        </h2>
        {isError ? (
          <ErrorState title="Could not load parcels" message={error.message} onRetry={refetch} />
        ) : isPending ? (
          <ParcelListSkeleton />
        ) : (
          <>
            <ParcelFilters
              status={status}
              onStatusChange={setStatus}
              query={query}
              onQueryChange={setQuery}
            />
            {visible.length ? (
              <ParcelList
                parcels={visible}
                renderActions={(parcel) =>
                  parcel.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setAction({ type: 'location', parcel })}
                        aria-label={`Update location of ${parcel.itemName}`}
                      >
                        <MapPin className="size-4" aria-hidden="true" />
                        Location
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setAction({ type: 'delivered', parcel })}
                        aria-label={`Mark ${parcel.itemName} delivered`}
                      >
                        <PackageCheck className="size-4" aria-hidden="true" />
                        Delivered
                      </Button>
                    </>
                  )
                }
              />
            ) : (
              <EmptyState
                icon={SearchX}
                title="Nothing here"
                description="No parcels match this filter right now."
              />
            )}
          </>
        )}
      </section>
      {action?.type === 'location' && (
        <UpdateLocationDialog parcel={action.parcel} open onClose={close} />
      )}
      {action?.type === 'delivered' && (
        <MarkDeliveredDialog parcel={action.parcel} open onClose={close} />
      )}
    </>
  );
}
