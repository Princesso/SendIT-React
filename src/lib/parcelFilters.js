export const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'canceled', label: 'Cancelled' },
];

export function filterParcels(parcels = [], { status = 'all', query = '' }) {
  const q = query.trim().toLowerCase();
  return parcels.filter((p) => {
    if (status !== 'all' && p.status !== status) return false;
    if (!q) return true;
    return [p.itemName, p.recipient, p.from, p.to, p.currentLocation, String(p.id)]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

export function countByStatus(parcels = []) {
  return parcels.reduce(
    (acc, p) => ({ ...acc, total: acc.total + 1, [p.status]: (acc[p.status] ?? 0) + 1 }),
    { total: 0, pending: 0, delivered: 0, canceled: 0 },
  );
}
