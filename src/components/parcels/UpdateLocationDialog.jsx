import { useState } from 'react';
import { toast } from 'sonner';
import { useUpdateLocation } from '../../hooks/useParcels.js';
import { rules, validate } from '../../lib/validation.js';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import Field from '../ui/Field.jsx';

export default function UpdateLocationDialog({ parcel, open, onClose }) {
  const [location, setLocation] = useState(parcel.currentLocation);
  const [error, setError] = useState('');
  const mutation = useUpdateLocation();

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate({ location }, { location: rules.address });
    if (errors.location) return setError(errors.location);
    setError('');
    try {
      await mutation.mutateAsync({ id: parcel.id, currentLocation: location });
      toast.success('Location updated');
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Update current location"
      description={`Where is "${parcel.itemName || 'this parcel'}" right now?`}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field
          label="Current location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          error={error}
          maxLength={120}
          required
        />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Save location
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
