import React from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ComptesPage from "./pages/ComptesPage";
import PublicationsPage from "./pages/PublicationsPage";
import AnnoncesPage from "./pages/AnnoncesPage";

function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Chargement de la session…</div>;
  }
  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/login" replace />;
  }
  return <Layout />;
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={!loading && user?.role === "ADMIN" ? <Navigate to="/admin" replace /> : <LoginPage />}
      />
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/comptes" element={<ComptesPage />} />
        <Route path="/publications" element={<PublicationsPage />} />
        <Route path="/annonces" element={<AnnoncesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
