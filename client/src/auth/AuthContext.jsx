import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { requestApi } from '../api/client.js';

const AuthContext = createContext(null);
const storageKey = 'gradstudio.pa3.token';
const guest = { token: null, user: null, status: 'guest', error: null };

function initialSession() {
  const token = sessionStorage.getItem(storageKey);
  return token ? { ...guest, token, status: 'loading' } : guest;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(initialSession);
  const { token, status } = session;

  const signOut = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setSession(guest);
  }, []);

  const request = useCallback(async (path, options) => {
    try {
      return await requestApi(path, { ...options, token });
    } catch (error) {
      if (error.status === 401 && token && sessionStorage.getItem(storageKey) === token) signOut();
      throw error;
    }
  }, [token, signOut]);

  useEffect(() => {
    if (!token || status !== 'loading') return;

    const controller = new AbortController();
    const { signal } = controller;
    request('/api/auth/me', { signal }).then(({ user }) => {
      if (!signal.aborted) setSession({ token, user, status: 'ready', error: null });
    }).catch(error => {
      if (!signal.aborted && error.status !== 401) {
        setSession({ token, user: null, status: 'error', error });
      }
    });
    return () => controller.abort();
  }, [request, status, token]);

  async function signIn(credentials, signal) {
    const { token, user } = await requestApi('/api/auth/login', {
      method: 'POST', body: credentials, signal,
    });
    if (signal.aborted) return;
    sessionStorage.setItem(storageKey, token);
    setSession({ token, user, status: 'ready', error: null });
  }

  function retrySession() {
    setSession(previous => ({ ...previous, status: 'loading', error: null }));
  }

  return (
    <AuthContext.Provider value={{ ...session, request, signIn, signOut, retrySession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
