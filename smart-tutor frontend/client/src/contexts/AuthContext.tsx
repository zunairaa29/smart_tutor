/**
 * AuthContext.tsx
 * ----------------
 * Provides current user state and login/logout helpers to the whole app.
 * Token is persisted in localStorage so the session survives page refreshes.
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "@/lib/api";

interface User {
  username: string;
  id?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  signup: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    if (token && username) {
      // Verify token is still valid
      authApi
        .me()
        .then((res) => setUser({ username: res.data.username, id: res.data.id }))
        .catch(() => {
          localStorage.removeItem("token");
          localStorage.removeItem("username");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await authApi.login(username, password);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("username", res.data.username);
    setUser({ username: res.data.username });
  }, []);

  const signup = useCallback(async (username: string, password: string) => {
    const res = await authApi.signup(username, password);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("username", res.data.username);
    setUser({ username: res.data.username });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
