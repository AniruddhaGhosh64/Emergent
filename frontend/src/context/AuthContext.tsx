import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { User, TokenResponse } from "../types";
import { api, tokenStore } from "../api/client";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  guestLogin: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(tokenStore.getToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token && !user) {
      api.auth.me()
        .then((userData) => setUser(userData))
        .catch(() => {
          tokenStore.removeToken();
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token, user]);

  const handleAuth = useCallback((res: TokenResponse) => {
    tokenStore.setToken(res.token);
    setToken(res.token);
    setUser(res.user);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.auth.login(email, password);
    handleAuth(res);
  }, [handleAuth]);

  const register = useCallback(async (email: string, password: string, name: string) => {
    const res = await api.auth.register(email, password, name);
    handleAuth(res);
  }, [handleAuth]);

  const guestLogin = useCallback(async () => {
    const res = await api.auth.guest();
    handleAuth(res);
  }, [handleAuth]);

  const logout = useCallback(() => {
    tokenStore.removeToken();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, guestLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
