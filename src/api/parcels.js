import { ApiError, extractMessage, request } from '../lib/api.js';

export const STATUSES = ['pending', 'delivered', 'canceled'];

/** Map a Send-IT parcel row (lower-case Postgres columns) to a camelCase view model. */
export function normalizeParcel(row) {
  if (!row) return null;
  const pick = (...keys) => keys.map((k) => row[k]).find((v) => v !== undefined && v !== null);
  return {
    id: pick('id'),
    ownerId: pick('placedBy', 'placedby'),
    itemName: pick('itemName', 'itemname') ?? '',
    recipient: pick('recipient', 'recipientName') ?? '',
    weight: Number(pick('weight') ?? 0),
    weightUnit: pick('weightmetric', 'weightMetric') ?? 'kg',
    status: String(pick('status') ?? 'pending').toLowerCase(),
    from: pick('fromAddress', 'fromaddress') ?? '',
    to: pick('toAddress', 'toaddress') ?? '',
    currentLocation: pick('currentLocation', 'currentlocation') ?? '',
    sentOn: pick('sentOn', 'senton') ?? null,
    deliveredOn: pick('deliveredOn', 'deliveredon') ?? null,
  };
}

// Some admin routes answer 200 with { Message: 'Only Admins can access this route' }.
function assertAllowed(data) {
  const message = extractMessage(data);
  if (/only admins/i.test(message)) throw new ApiError(message, 403, data);
  return data;
}

/** GET /parcels: the user's parcels, or every parcel for admins. 204 means none. */
export async function listParcels({ signal } = {}) {
  const data = await request('/parcels', { signal });
  const rows = Array.isArray(data?.data) ? data.data : [];
  return rows.map(normalizeParcel).sort((a, b) => Number(b.id) - Number(a.id));
}

export async function getParcel(id, { signal } = {}) {
  const data = await request(`/parcels/${encodeURIComponent(id)}`, { signal });
  if (!data?.data) throw new ApiError('We could not find that parcel.', 404, data);
  return normalizeParcel(data.data);
}

export async function createParcel({ itemName, recipientName, weight, fromAddress, toAddress }) {
  const data = await request('/parcels', {
    method: 'POST',
    body: {
      itemName: itemName.trim(),
      recipientName: recipientName.trim(),
      weight: Number(weight),
      fromAddress: fromAddress.trim(),
      toAddress: toAddress.trim(),
    },
  });
  return normalizeParcel(data?.data);
}

export async function changeDestination(id, toAddress) {
  const data = await request(`/parcels/${encodeURIComponent(id)}/destination`, {
    method: 'PATCH',
    body: { toAddress: toAddress.trim() },
  });
  if (!data?.data) throw new ApiError('Only the owner can change this parcel destination.', 403);
  return normalizeParcel(data.data);
}

export async function cancelParcel(id) {
  const data = await request(`/parcels/${encodeURIComponent(id)}/cancel`, { method: 'PATCH' });
  return normalizeParcel(data?.data);
}

/** Admin: PATCH /parcels/:id/status. The API only accepts "delivered" for pending parcels. */
export async function updateStatus(id, status) {
  const data = await request(`/parcels/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return assertAllowed(data);
}

/** Admin: PATCH /parcels/:id/currentlocation */
export async function updateLocation(id, currentLocation) {
  const data = await request(`/parcels/${encodeURIComponent(id)}/currentlocation`, {
    method: 'PATCH',
    body: { currentLocation: currentLocation.trim() },
  });
  assertAllowed(data);
  return normalizeParcel(data?.data);
}
