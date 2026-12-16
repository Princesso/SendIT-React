import { describe, expect, it } from 'vitest';
import { clearSession, decodeToken, isExpired, loadSession, saveSession } from './session.js';
import { makeToken } from '../test/tokens.js';

describe('session', () => {
  it('decodes the Send-IT login token claims', () => {
    const claims = decodeToken(makeToken({ username: 'Oluebube' }));
    expect(claims).toMatchObject({ userId: 7, username: 'Oluebube', isAdmin: false });
  });

  it('rejects malformed tokens', () => {
    expect(decodeToken('nope')).toBeNull();
    expect(decodeToken('a.%%%.c')).toBeNull();
    expect(decodeToken(undefined)).toBeNull();
  });

  it('detects expiry', () => {
    const now = Date.now();
    expect(isExpired({ exp: Math.floor(now / 1000) - 10 }, now)).toBe(true);
    expect(isExpired({ exp: Math.floor(now / 1000) + 3600 }, now)).toBe(false);
  });

  it('saves to sessionStorage and restores the user', () => {
    const token = makeToken({ isAdmin: true });
    expect(saveSession(token)?.user).toMatchObject({ id: 7, name: 'Ada', isAdmin: true });
    expect(window.localStorage.length).toBe(0);
    expect(loadSession()).toMatchObject({ token, user: { email: 'ada@example.com' } });
    clearSession();
    expect(loadSession()).toBeNull();
  });

  it('refuses and clears expired tokens', () => {
    const expired = makeToken({ exp: Math.floor(Date.now() / 1000) - 60 });
    expect(saveSession(expired)).toBeNull();
    window.sessionStorage.setItem('sendit.session', expired);
    expect(loadSession()).toBeNull();
    expect(window.sessionStorage.getItem('sendit.session')).toBeNull();
  });
});
