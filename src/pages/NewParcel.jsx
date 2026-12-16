import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, MapPin, Package, User } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateParcel } from '../hooks/useParcels.js';
import { formatWeight } from '../lib/format.js';
import { rules, validate } from '../lib/validation.js';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';

const schema = {
  itemName: rules.itemName,
  weight: rules.weight,
  recipientName: rules.recipientName,
  fromAddress: rules.address,
  toAddress: rules.address,
};

function Section({ icon: Icon, title, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
        <span className="grid size-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

export default function NewParcel() {
  const navigate = useNavigate();
  const mutation = useCreateParcel();
  const [values, setValues] = useState({
    itemName: '',
    weight: '',
    recipientName: '',
    fromAddress: '',
    toAddress: '',
  });
  const [errors, setErrors] = useState({});

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values, schema);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      const parcel = await mutation.mutateAsync(values);
      toast.success('Delivery booked! We will keep you posted.');
      navigate(parcel?.id ? `/parcels/${parcel.id}` : '/dashboard');
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <title>New delivery · SendIT</title>
      <PageHeader
        eyebrow="New delivery"
        title="Book a delivery"
        description="Fill in the details and we will handle the rest."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card as="form" onSubmit={handleSubmit} noValidate className="space-y-8 p-6 sm:p-8">
          <Section icon={Package} title="What are you sending?">
            <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
              <Field
                label="Item name"
                placeholder="e.g. Laptop, documents"
                value={values.itemName}
                onChange={update('itemName')}
                error={errors.itemName}
                maxLength={30}
                required
              />
              <Field
                label="Weight (kg)"
                type="number"
                inputMode="decimal"
                min="0.1"
                max="1000"
                step="0.1"
                placeholder="1.5"
                value={values.weight}
                onChange={update('weight')}
                error={errors.weight}
                required
              />
            </div>
          </Section>
          <Section icon={User} title="Who is it for?">
            <Field
              label="Recipient name"
              autoComplete="off"
              value={values.recipientName}
              onChange={update('recipientName')}
              error={errors.recipientName}
              maxLength={40}
              required
            />
          </Section>
          <Section icon={MapPin} title="Route">
            <Field
              label="Pickup address"
              placeholder="Street, area, city"
              value={values.fromAddress}
              onChange={update('fromAddress')}
              error={errors.fromAddress}
              maxLength={120}
              required
            />
            <Field
              label="Destination address"
              placeholder="Street, area, city"
              value={values.toAddress}
              onChange={update('toAddress')}
              error={errors.toAddress}
              maxLength={120}
              required
            />
          </Section>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Button variant="secondary" to="/dashboard">
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              Book delivery
            </Button>
          </div>
        </Card>
        <aside aria-label="Order summary" className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <h2 className="text-sm font-semibold text-slate-900">Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Item</dt>
                <dd className="truncate font-medium text-slate-900">{values.itemName || '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Weight</dt>
                <dd className="font-medium text-slate-900">
                  {values.weight ? formatWeight(values.weight) : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Recipient</dt>
                <dd className="truncate font-medium text-slate-900">
                  {values.recipientName || '—'}
                </dd>
              </div>
            </dl>
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">From</p>
              <p className="mt-0.5 font-medium text-slate-800">
                {values.fromAddress || 'Pickup address'}
              </p>
              <ArrowDown className="my-2 size-4 text-brand-500" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">To</p>
              <p className="mt-0.5 font-medium text-slate-800">
                {values.toAddress || 'Destination address'}
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
