import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI, registerUnauthorizedHandler, setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
    });
  }, [clearSession]);

  // Verify existing session on initial app load via /api/auth/me (HttpOnly cookie)
  useEffect(() => {
    let mounted = true;

    async function verifySession() {
      try {
        const { data } = await authAPI.me();
        if (mounted && data?.user) {
          if (data.token) {
            setAccessToken(data.token);
          }
          setUser(data.user);
        }
      } catch {
        if (mounted) {
          clearSession();
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    verifySession();
    return () => {
      mounted = false;
    };
  }, [clearSession]);

  const signup = useCallback(async ({ fullName, email, password }) => {
    const { data } = await authAPI.signup({ fullName, email, password });
    setAccessToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await authAPI.login({ email, password });
    setAccessToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // Clear client state even if network request fails
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
