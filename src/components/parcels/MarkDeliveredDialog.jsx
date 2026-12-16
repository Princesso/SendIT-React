import { toast } from 'sonner';
import { useUpdateStatus } from '../../hooks/useParcels.js';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';

export default function MarkDeliveredDialog({ parcel, open, onClose }) {
  const mutation = useUpdateStatus();

  async function handleConfirm() {
    try {
      await mutation.mutateAsync({ id: parcel.id, status: 'delivered' });
      toast.success('Marked as delivered');
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Mark as delivered?"
      description={`Confirm that "${parcel.itemName || 'this parcel'}" reached ${parcel.recipient || 'the recipient'} at ${parcel.to}.`}
    >
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Not yet
        </Button>
        <Button onClick={handleConfirm} loading={mutation.isPending}>
          Mark delivered
        </Button>
      </div>
    </Dialog>
  );
}
