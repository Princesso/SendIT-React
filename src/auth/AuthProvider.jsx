import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { configureApi } from '../lib/api.js';
import { clearSession, loadSession, saveSession } from '../lib/session.js';
import * as authApi from '../api/auth.js';
import { AuthContext, UNAUTHORIZED_EVENT } from './AuthContext.js';

function initialise() {
  configureApi({
    tokenGetter: () => loadSession()?.token ?? null,
    unauthorizedHandler: () => window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)),
  });
  return loadSession();
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(initialise);
  const queryClient = useQueryClient();

  const logout = useCallback(
    (reason) => {
      clearSession();
      setSession(null);
      queryClient.clear();
      if (reason === 'expired') toast.error('Your session has expired. Please log in again.');
    },
    [queryClient],
  );

  // Any API call rejected for a bad/expired token signs the user out everywhere.
  useEffect(() => {
    const onUnauthorized = () => logout('expired');
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [logout]);

  // Sign out as soon as the token expires, even if the user is idle.
  useEffect(() => {
    const expiresAt = session?.user.expiresAt;
    if (!expiresAt) return undefined;
    const delay = Math.min(Math.max(expiresAt - Date.now(), 0), 2 ** 31 - 1);
    const timer = setTimeout(() => logout('expired'), delay);
    return () => clearTimeout(timer);
  }, [session, logout]);

  const login = useCallback(async ({ email, password }) => {
    const token = await authApi.login({ email, password });
    const next = saveSession(token);
    if (!next) throw new Error('The server returned an invalid session. Please try again.');
    setSession(next);
    return next.user;
  }, []);

  const signup = useCallback(
    async (values) => {
      await authApi.signup(values);
      return login({ email: values.email, password: values.password });
    },
    [login],
  );

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      isAdmin: Boolean(session?.user.isAdmin),
      login,
      signup,
      logout,
    }),
    [session, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
