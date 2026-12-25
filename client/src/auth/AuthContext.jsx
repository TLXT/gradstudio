import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { api } from '../api/client.js';
import { createSession } from './session.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session] = useState(() => {
    let storage;
    try {
      storage = window.localStorage;
    } catch {
      storage = {
        getItem() {
          throw new Error('Storage unavailable');
        },
      };
    }
    return createSession(api, storage);
  });
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  useEffect(() => {
    void session.initialize();
    return () => session.dispose();
  }, [session]);
  const value = useMemo(
    () => ({ ...snapshot, login: session.login, logout: session.logout, retry: session.retry }),
    [session, snapshot],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth cần AuthProvider.');
  return auth;
}
