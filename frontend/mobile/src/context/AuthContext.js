import React, { createContext, useContext, useEffect, useState } from "react";
import {
  fetchMe,
  login as loginService,
  logout as logoutService
} from "../api/authService";
import { purgerJetons, setUnauthorizedHandler } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });

    async function restaurerSession() {
      try {
        const u = await fetchMe();
        if (u) setUser(u);
      } catch (e) {
        await purgerJetons();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restaurerSession();
  }, []);

  async function login(email, password) {
    const u = await loginService(email, password);
    setUser(u);
  }

  async function logout() {
    await logoutService();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthProvider manquant");
  return ctx;
}
