import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Navigation, PackageCheck, XCircle } from 'lucide-react';
import { useAuth } from '../auth/useAuth.js';
import { useParcel } from '../hooks/useParcels.js';
import { formatDateTime, formatWeight, trackingCode } from '../lib/format.js';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import TrackingTimeline from '../components/parcels/TrackingTimeline.jsx';
import ChangeDestinationDialog from '../components/parcels/ChangeDestinationDialog.jsx';
import CancelParcelDialog from '../components/parcels/CancelParcelDialog.jsx';
import UpdateLocationDialog from '../components/parcels/UpdateLocationDialog.jsx';
import MarkDeliveredDialog from '../components/parcels/MarkDeliveredDialog.jsx';

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 font-medium text-slate-900">{children || '—'}</dd>
    </div>
  );
}

export default function ParcelDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const { data: parcel, isPending, isError, error, refetch } = useParcel(id);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  const backTo = isAdmin ? '/admin' : '/dashboard';
  const back = (
    <Link
      to={backTo}
      className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to {isAdmin ? 'admin console' : 'dashboard'}
    </Link>
  );

  if (isError) {
    return (
      <>
        {back}
        <ErrorState title="Could not load this parcel" message={error.message} onRetry={refetch} />
      </>
    );
  }

  if (isPending || !parcel) {
    return (
      <>
        {back}
        <Skeleton className="h-8 w-64" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </>
    );
  }

  const isPendingParcel = parcel.status === 'pending';
  const isOwner = String(parcel.ownerId) === String(user?.id);

  return (
    <>
      <title>{`${parcel.itemName || 'Parcel'} · SendIT`}</title>
      {back}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-sm text-slate-400">{trackingCode(parcel.id)}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {parcel.itemName || 'Parcel'}
            </h1>
            <StatusBadge status={parcel.status} />
          </div>
        </div>
        {isPendingParcel && (
          <div className="flex flex-wrap gap-2">
            {isOwner && (
              <>
                <Button variant="secondary" onClick={() => setDialog('destination')}>
                  <Navigation className="size-4" aria-hidden="true" />
                  Change destination
                </Button>
                <Button
                  variant="ghost"
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => setDialog('cancel')}
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  Cancel order
                </Button>
              </>
            )}
            {isAdmin && (
              <>
                <Button variant="secondary" onClick={() => setDialog('location')}>
                  <MapPin className="size-4" aria-hidden="true" />
                  Update location
                </Button>
                <Button onClick={() => setDialog('delivered')}>
                  <PackageCheck className="size-4" aria-hidden="true" />
                  Mark delivered
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Card className="p-6 sm:p-8">
          <h2 className="mb-6 text-lg font-semibold text-slate-900">Tracking</h2>
          <TrackingTimeline parcel={parcel} />
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900">Details</h2>
          <dl className="mt-5 grid grid-cols-2 gap-5 text-sm">
            <div className="col-span-2">
              <Detail label="Destination">{parcel.to}</Detail>
            </div>
            <div className="col-span-2">
              <Detail label="Pickup">{parcel.from}</Detail>
            </div>
            <div className="col-span-2">
              <Detail label="Current location">{parcel.currentLocation}</Detail>
            </div>
            <Detail label="Recipient">{parcel.recipient}</Detail>
            <Detail label="Weight">{formatWeight(parcel.weight, parcel.weightUnit)}</Detail>
            <div className="col-span-2">
              <Detail label="Booked">{formatDateTime(parcel.sentOn)}</Detail>
            </div>
          </dl>
        </Card>
      </div>

      {dialog === 'destination' && <ChangeDestinationDialog parcel={parcel} open onClose={close} />}
      {dialog === 'cancel' && <CancelParcelDialog parcel={parcel} open onClose={close} />}
      {dialog === 'location' && <UpdateLocationDialog parcel={parcel} open onClose={close} />}
      {dialog === 'delivered' && <MarkDeliveredDialog parcel={parcel} open onClose={close} />}
    </>
  );
}
