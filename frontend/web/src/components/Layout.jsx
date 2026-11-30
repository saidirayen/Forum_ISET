import React from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LIENS = [
  { to: "/admin", label: "Tableau de bord" },
  { to: "/comptes", label: "Comptes" },
  { to: "/publications", label: "Publications" },
  { to: "/annonces", label: "Annonces" }
];

function initiales(fullName) {
  return (fullName || "A")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="barre admin">
        <Link className="marque" to="/admin">
          Forum ISET
        </Link>

        <nav aria-label="Navigation principale">
          {LIENS.map((lien) => (
            <NavLink
              key={lien.to}
              to={lien.to}
              end={lien.to === "/admin"}
              className={({ isActive }) => (isActive ? "actif" : undefined)}
            >
              {lien.label}
            </NavLink>
          ))}
        </nav>

        <div className="profil" title={`${user?.fullName || ""} · ${user?.email || ""}`}>
          <span className="avatar">{initiales(user?.fullName)}</span>
          <span className="nom">{user?.fullName}</span>
        </div>
        <button type="button" className="sortie" onClick={logout}>
          Déconnexion
        </button>
      </header>

      <main className="espace admin">
        <div className="espace-contenu">
          <Outlet />
        </div>
      </main>
    </>
  );
}
