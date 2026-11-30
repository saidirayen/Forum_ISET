import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../api/admin";
import { messageErreur } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Alert } from "../components/ui";

function BarChart({ titre, donnees }) {
  const lignes = donnees || [];
  const max = Math.max(1, ...lignes.map((ligne) => ligne.nombre));

  return (
    <section className="panneau">
      <h2>{titre}</h2>
      {lignes.length === 0 ? (
        <p className="vide">Aucune donnée.</p>
      ) : (
        <div className="chart">
          {lignes.map((ligne) => (
            <div className="chart-row" key={ligne.mois}>
              <span>{ligne.mois}</span>
              <div className="chart-bar">
                <span style={{ width: `${Math.round((ligne.nombre / max) * 100)}%` }} />
              </div>
              <strong>{ligne.nombre}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    setErreur("");
    try {
      setStats(await adminApi.statistiques());
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const kpis = stats
    ? [
        ["Utilisateurs", stats.utilisateurs],
        ["Étudiants", stats.etudiants],
        ["Professeurs", stats.professeurs],
        ["Comptes actifs", stats.comptesActifs],
        ["Comptes en attente", stats.comptesEnAttente],
        ["Publications", stats.publications],
        ["Commentaires", stats.commentaires],
        ["Annonces", stats.annonces]
      ]
    : [];

  return (
    <div className="tableau-bord">
      <div className="entete-page">
        <div>
          <h1>Tableau de bord</h1>
          <p>Bienvenue, {user?.fullName}. Vue d’ensemble de la plateforme.</p>
        </div>
        <button type="button" className="btn btn-secondaire" onClick={charger}>
          Actualiser
        </button>
      </div>

      <Alert type="error">{erreur}</Alert>

      <div className="kpis">
        {kpis.map(([label, valeur]) => (
          <div className="kpi" key={label}>
            <strong>{valeur}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="graphiques">
        <BarChart titre="Publications par mois" donnees={stats?.publicationsParMois} />
        <BarChart titre="Commentaires par mois" donnees={stats?.commentairesParMois} />
      </div>

      <section className="panneau acces">
        <h2>Accès rapides</h2>
        <div className="acces-grille">
          <Link className="acces-carte panneau" to="/comptes">
            <strong>Gestion des comptes</strong>
            <span>Valider les inscriptions, gérer les statuts et les professeurs</span>
          </Link>
          <Link className="acces-carte panneau" to="/comptes">
            <strong>Matricules</strong>
            <span>Ajouter, modifier ou supprimer un matricule</span>
          </Link>
          <Link className="acces-carte panneau" to="/publications">
            <strong>Publications</strong>
            <span>Modérer les publications et les commentaires</span>
          </Link>
          <Link className="acces-carte panneau" to="/annonces">
            <strong>Annonces</strong>
            <span>Consulter et supprimer toutes les annonces</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
