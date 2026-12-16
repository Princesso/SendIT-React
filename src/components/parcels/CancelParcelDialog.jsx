import { toast } from 'sonner';
import { useCancelParcel } from '../../hooks/useParcels.js';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';

export default function CancelParcelDialog({ parcel, open, onClose }) {
  const mutation = useCancelParcel();

  async function handleConfirm() {
    try {
      await mutation.mutateAsync(parcel.id);
      toast.success('Order cancelled');
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Cancel this delivery?"
      description={`"${parcel.itemName || 'This parcel'}" will not be delivered. This cannot be undone.`}
    >
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Keep order
        </Button>
        <Button variant="danger" onClick={handleConfirm} loading={mutation.isPending}>
          Yes, cancel order
        </Button>
      </div>
    </Dialog>
  );
}
