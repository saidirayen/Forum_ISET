import React, { createContext, useContext, useEffect, useState } from "react";
import api, {
  clearSession,
  getRefreshToken,
  getStoredUser,
  setSession,
  updateStoredUser
} from "../api/client";
import { loginAdmin, logoutAdmin } from "../api/admin";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restaurerSession() {
      try {
        if (!getRefreshToken()) {
          clearSession();
          setUser(null);
          return;
        }
        const { data } = await api.get("/me");
        if (data.user?.role !== "ADMIN") {
          clearSession();
          setUser(null);
          return;
        }
        setUser(data.user);
        updateStoredUser(data.user);
      } catch (e) {
        clearSession();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    const onUnauthorized = () => setUser(null);
    window.addEventListener("forum:unauthorized", onUnauthorized);
    restaurerSession();

    return () => window.removeEventListener("forum:unauthorized", onUnauthorized);
  }, []);

  async function login(email, password) {
    const data = await loginAdmin(email, password);
    if (data.user?.role !== "ADMIN") {
      clearSession();
      throw new Error("Accès réservé à l'administrateur.");
    }
    setSession(data);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await logoutAdmin(getRefreshToken());
    } catch (e) {
      // La déconnexion locale a toujours lieu, même si le serveur est injoignable.
    }
    clearSession();
    setUser(null);
  }

  function refreshUser(updated) {
    updateStoredUser(updated);
    setUser(updated);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthProvider manquant");
  return ctx;
}
