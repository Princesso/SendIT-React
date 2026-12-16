import { afterEach, describe, expect, it, vi } from 'vitest';
import { listParcels, normalizeParcel, updateStatus } from './parcels.js';

const row = {
  id: 3,
  placedby: 7,
  weight: '2.5',
  weightmetric: 'kg',
  senton: '2026-12-01T10:00:00.000Z',
  deliveredon: null,
  status: 'pending',
  fromaddress: 'Yaba, Lagos',
  toaddress: 'Wuse, Abuja',
  currentlocation: 'Yaba, Lagos',
  itemname: 'Laptop',
  recipient: 'Chidi',
};

function respond(status, body) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      status,
      ok: status < 300,
      text: () => Promise.resolve(body ? JSON.stringify(body) : ''),
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('parcels api', () => {
  it('normalises Postgres rows', () => {
    expect(normalizeParcel(row)).toMatchObject({
      id: 3,
      itemName: 'Laptop',
      weight: 2.5,
      from: 'Yaba, Lagos',
      to: 'Wuse, Abuja',
      currentLocation: 'Yaba, Lagos',
    });
  });

  it('treats 204 as an empty list', async () => {
    respond(204);
    await expect(listParcels()).resolves.toEqual([]);
  });

  it('sorts newest first', async () => {
    respond(200, { data: [row, { ...row, id: 9 }] });
    const parcels = await listParcels();
    expect(parcels.map((p) => p.id)).toEqual([9, 3]);
  });

  it('turns the admin-only 200 response into an error', async () => {
    respond(200, { Message: 'Only Admins can access this route' });
    await expect(updateStatus(3, 'delivered')).rejects.toMatchObject({ status: 403 });
  });
});
