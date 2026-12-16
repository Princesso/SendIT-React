import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '../test/render.jsx';
import { makeToken } from '../test/tokens.js';
import { GuestOnly, RequireAdmin, RequireAuth } from './guards.jsx';
import { safeRedirect } from './redirect.js';

function routes() {
  return (
    <Routes>
      <Route path="/login" element={<p>login page</p>} />
      <Route element={<GuestOnly />}>
        <Route path="/signup" element={<p>signup page</p>} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<p>dashboard page</p>} />
      </Route>
      <Route element={<RequireAdmin />}>
        <Route path="/admin" element={<p>admin page</p>} />
      </Route>
    </Routes>
  );
}

function signIn(claims) {
  window.sessionStorage.setItem('sendit.session', makeToken(claims));
}

describe('route guards', () => {
  it('sends anonymous users to login', () => {
    renderWithProviders(routes(), { route: '/dashboard' });
    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('lets signed-in users through', () => {
    signIn();
    renderWithProviders(routes(), { route: '/dashboard' });
    expect(screen.getByText('dashboard page')).toBeInTheDocument();
  });

  it('keeps regular users out of the admin console', () => {
    signIn({ isAdmin: false });
    renderWithProviders(routes(), { route: '/admin' });
    expect(screen.getByText('dashboard page')).toBeInTheDocument();
  });

  it('lets admins into the admin console', () => {
    signIn({ isAdmin: true });
    renderWithProviders(routes(), { route: '/admin' });
    expect(screen.getByText('admin page')).toBeInTheDocument();
  });

  it('treats an expired token as signed out', () => {
    signIn({ exp: Math.floor(Date.now() / 1000) - 5 });
    renderWithProviders(routes(), { route: '/dashboard' });
    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('redirects signed-in users away from guest pages', () => {
    signIn();
    renderWithProviders(routes(), { route: '/signup' });
    expect(screen.getByText('dashboard page')).toBeInTheDocument();
  });

  it('only allows same-app redirect targets', () => {
    expect(safeRedirect({ pathname: '/parcels/3' }, '/dashboard')).toBe('/parcels/3');
    expect(safeRedirect({ pathname: '//evil.example' }, '/dashboard')).toBe('/dashboard');
    expect(safeRedirect('https://evil.example', '/dashboard')).toBe('/dashboard');
    expect(safeRedirect(undefined, '/admin')).toBe('/admin');
  });
});
