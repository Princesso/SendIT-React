import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App.jsx';
import { renderWithProviders } from '../test/render.jsx';
import { mockApi } from '../test/fetch.js';
import { makeToken } from '../test/tokens.js';

afterEach(() => vi.unstubAllGlobals());

describe('auth flow', () => {
  it('shows validation errors without calling the API', async () => {
    const fetchMock = mockApi({});
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await userEvent.click(await screen.findByRole('button', { name: /log in/i }));
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('logs in, stores the session and lands on the dashboard', async () => {
    const fetchMock = mockApi({
      'POST /auth/login': [
        200,
        { token: makeToken({ username: 'Ada' }), message: 'Login successful' },
      ],
      'GET /parcels': [204],
    });
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await userEvent.type(await screen.findByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'secret123');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('heading', { name: /, Ada$/ })).toBeInTheDocument();
    expect(await screen.findByText('No deliveries yet')).toBeInTheDocument();
    expect(window.sessionStorage.getItem('sendit.session')).toBeTruthy();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({ email: 'ada@example.com', password: 'secret123' });
  });

  it('shows the API error when credentials are wrong', async () => {
    mockApi({ 'POST /auth/login': [401, { status: 401, error: 'Invalid email or password' }] });
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await userEvent.type(await screen.findByLabelText('Email'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(window.sessionStorage.getItem('sendit.session')).toBeNull();
  });

  it('signs up and then logs in automatically', async () => {
    const fetchMock = mockApi({
      'POST /auth/signup': [200, { status: 200, message: 'User saved successfully' }],
      'POST /auth/login': [200, { token: makeToken({ username: 'Chidi' }) }],
      'GET /parcels': [204],
    });
    renderWithProviders(<AppRoutes />, { route: '/signup' });
    await userEvent.type(await screen.findByLabelText('First name'), 'Chidi');
    await userEvent.type(screen.getByLabelText('Last name'), 'Okeke');
    await userEvent.type(screen.getByLabelText('Username'), 'chidi');
    await userEvent.type(screen.getByLabelText('Email'), 'chidi@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'parcel2026');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByRole('heading', { name: /, Chidi$/ })).toBeInTheDocument();
    expect(fetchMock.mock.calls.map(([url]) => new URL(url).pathname)).toEqual(
      expect.arrayContaining(['/api/v1/auth/signup', '/api/v1/auth/login']),
    );
  });

  it('shows a duplicate-email conflict from the API', async () => {
    mockApi({
      'POST /auth/signup': [409, { status: 409, error: 'A user with this email already exists' }],
    });
    renderWithProviders(<AppRoutes />, { route: '/signup' });
    await userEvent.type(await screen.findByLabelText('First name'), 'Chidi');
    await userEvent.type(screen.getByLabelText('Last name'), 'Okeke');
    await userEvent.type(screen.getByLabelText('Username'), 'chidi');
    await userEvent.type(screen.getByLabelText('Email'), 'chidi@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'parcel2026');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });

  it('logs the user out when the API rejects their token', async () => {
    window.sessionStorage.setItem('sendit.session', makeToken());
    mockApi({ 'GET /parcels': [403, { status: 403, error: 'Invalid or expired token' }] });
    renderWithProviders(<AppRoutes />, { route: '/dashboard' });
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    await waitFor(() => expect(window.sessionStorage.getItem('sendit.session')).toBeNull());
  });
});
