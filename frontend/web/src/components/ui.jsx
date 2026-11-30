import React from "react";

const STATUTS = {
  ACTIF: { label: "Actif", className: "actif" },
  EN_ATTENTE: { label: "En attente", className: "en-attente" },
  INACTIF: { label: "Inactif", className: "inactif" },
  BANNI: { label: "Banni", className: "banni" }
};

const ROLES = {
  ADMIN: "Administrateur",
  PROF: "Professeur",
  STUDENT: "Étudiant"
};

const TYPES_ALERTE = {
  error: "erreur",
  success: "succes",
  info: "info"
};

export function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function StatutBadge({ statut }) {
  const info = STATUTS[statut] || { label: statut || "-", className: "en-attente" };
  return <span className={`statut-indicateur ${info.className}`}>{info.label}</span>;
}

export function ComptesEnAttenteBadge({ count }) {
  if (!count) return null;
  return <span className="badge-onglet">{count}</span>;
}

export function RoleLabel({ role }) {
  return <span>{ROLES[role] || role || "-"}</span>;
}

export function Card({ title, actions, children, className = "" }) {
  return (
    <section className={`panneau ${className}`.trim()}>
      {(title || actions) && (
        <div className="barre-outils">
          {title && <h2>{title}</h2>}
          {actions && <div className="actions-barre">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Alert({ type = "info", children }) {
  if (!children) return null;
  return <div className={`msg msg-${TYPES_ALERTE[type] || "info"}`}>{children}</div>;
}

export function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function splitFullName(fullName) {
  const parts = (fullName || "").trim().split(/\s+/);
  if (parts.length === 0) return { prenom: "", nom: "" };
  if (parts.length === 1) return { prenom: parts[0], nom: "" };
  return { prenom: parts[0], nom: parts.slice(1).join(" ") };
}
