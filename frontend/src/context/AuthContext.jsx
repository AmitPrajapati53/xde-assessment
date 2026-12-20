import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  api,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      const token = getStoredToken();
      if (!token) {
        if (active) setAuthLoading(false);
        return;
      }

      try {
        const me = await api.get("/auth/me", { auth: true });
        if (active) setUser(me);
      } catch {
        if (active) {
          setStoredToken(null);
          setUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    hydrateUser();
    return () => {
      active = false;
    };
  }, []);

  // Option 2: register creates the account only (no token issued here).
  const register = useCallback(async ({ email, password }) => {
    return api.post("/auth/register", { email, password }, { auth: false });
  }, []);

  // Login is the sole place that issues and stores the JWT token.
  const login = useCallback(async ({ email, password }) => {
    const data = await api.post("/auth/login", { email, password }, { auth: false });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    authLoading,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
