import { useState } from 'react';
import { toast } from 'sonner';
import { useChangeDestination } from '../../hooks/useParcels.js';
import { rules, validate } from '../../lib/validation.js';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import Field from '../ui/Field.jsx';

export default function ChangeDestinationDialog({ parcel, open, onClose }) {
  const [toAddress, setToAddress] = useState(parcel.to);
  const [error, setError] = useState('');
  const mutation = useChangeDestination();

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate({ toAddress }, { toAddress: rules.address });
    if (errors.toAddress) return setError(errors.toAddress);
    if (toAddress.trim() === parcel.to) return setError('Enter a different destination');
    setError('');
    try {
      await mutation.mutateAsync({ id: parcel.id, toAddress });
      toast.success('Destination updated');
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Change destination"
      description="Your parcel will be rerouted to the new address."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field
          label="New destination address"
          value={toAddress}
          onChange={(e) => setToAddress(e.target.value)}
          error={error}
          autoComplete="street-address"
          maxLength={120}
          required
        />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep current
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Update destination
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
