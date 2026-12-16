import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App.jsx';
import { renderWithProviders } from '../test/render.jsx';
import { mockApi } from '../test/fetch.js';
import { makeToken } from '../test/tokens.js';

const row = (overrides) => ({
  id: 1,
  placedby: 7,
  weight: 2,
  weightmetric: 'kg',
  senton: '2026-12-10T09:00:00.000Z',
  status: 'pending',
  fromaddress: 'Yaba, Lagos',
  toaddress: 'Wuse, Abuja',
  currentlocation: 'Ibadan hub',
  itemname: 'Laptop',
  recipient: 'Chidi',
  ...overrides,
});

afterEach(() => vi.unstubAllGlobals());

describe('parcels', () => {
  it('lists parcels with stats and filters by status', async () => {
    window.sessionStorage.setItem('sendit.session', makeToken());
    mockApi({
      'GET /parcels': [
        200,
        { data: [row(), row({ id: 2, itemname: 'Shoes', status: 'delivered' })] },
      ],
    });
    renderWithProviders(<AppRoutes />, { route: '/dashboard' });
    expect(await screen.findByRole('link', { name: 'Laptop' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shoes' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delivered' }));
    expect(screen.queryByRole('link', { name: 'Laptop' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shoes' })).toBeInTheDocument();
  });

  it('shows an error state with retry when loading fails', async () => {
    window.sessionStorage.setItem('sendit.session', makeToken());
    mockApi({ 'GET /parcels': [500, { status: 500, error: 'Internal server error' }] });
    renderWithProviders(<AppRoutes />, { route: '/dashboard' });
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not load your parcels');
    expect(within(alert).getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('validates and books a new delivery', async () => {
    window.sessionStorage.setItem('sendit.session', makeToken());
    const fetchMock = mockApi({
      'POST /parcels': [201, { status: 201, data: row({ id: 12, itemname: 'Books' }) }],
      'GET /parcels/12': [200, { status: 200, data: row({ id: 12, itemname: 'Books' }) }],
      'GET /parcels': [200, { data: [row({ id: 12, itemname: 'Books' })] }],
    });
    renderWithProviders(<AppRoutes />, { route: '/parcels/new' });
    await userEvent.click(await screen.findByRole('button', { name: /book delivery/i }));
    expect(screen.getByText('Item name is required')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText('Item name'), 'Books');
    await userEvent.type(screen.getByLabelText('Weight (kg)'), '1.5');
    await userEvent.type(screen.getByLabelText('Recipient name'), 'Chidi');
    await userEvent.type(screen.getByLabelText('Pickup address'), 'Yaba, Lagos');
    await userEvent.type(screen.getByLabelText('Destination address'), 'Wuse, Abuja');
    await userEvent.click(screen.getByRole('button', { name: /book delivery/i }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({
      itemName: 'Books',
      recipientName: 'Chidi',
      weight: 1.5,
      fromAddress: 'Yaba, Lagos',
      toAddress: 'Wuse, Abuja',
    });
  });

  it('lets the owner cancel a pending parcel after confirming', async () => {
    window.sessionStorage.setItem('sendit.session', makeToken({ userId: 7 }));
    let parcel = row();
    const fetchMock = mockApi({
      'GET /parcels/1': () => [200, { status: 200, data: parcel }],
      'PATCH /parcels/1/cancel': () => {
        parcel = row({ status: 'canceled' });
        return [200, { status: 200, data: parcel }];
      },
      'GET /parcels': () => [200, { data: [parcel] }],
    });
    renderWithProviders(<AppRoutes />, { route: '/parcels/1' });
    await userEvent.click(await screen.findByRole('button', { name: /cancel order/i }));
    const dialog = screen.getByRole('dialog', { name: /cancel this delivery/i });
    await userEvent.click(within(dialog).getByRole('button', { name: /yes, cancel order/i }));
    expect(await screen.findByText('Order cancelled', { selector: 'p' })).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, init]) => init.method === 'PATCH')).toBe(true);
  });

  it('shows admin actions only to admins', async () => {
    window.sessionStorage.setItem('sendit.session', makeToken({ isAdmin: true, userId: 1 }));
    mockApi({ 'GET /parcels': [200, { data: [row()] }] });
    renderWithProviders(<AppRoutes />, { route: '/admin' });
    expect(
      await screen.findByRole('button', { name: /mark laptop delivered/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /update location of laptop/i })).toBeInTheDocument();
  });
});
