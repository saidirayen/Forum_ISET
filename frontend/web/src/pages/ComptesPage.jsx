import React, { useCallback, useEffect, useState } from "react";
import { adminApi } from "../api/admin";
import { messageErreur } from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  Alert,
  ComptesEnAttenteBadge,
  Modal,
  RoleLabel,
  StatutBadge,
  formatDate,
  splitFullName
} from "../components/ui";

const FILTRES = ["", "ACTIF", "INACTIF", "BANNI"];

export default function ComptesPage() {
  const { user: admin, refreshUser } = useAuth();
  const [onglet, setOnglet] = useState("comptes");
  const [users, setUsers] = useState([]);
  const [filtre, setFiltre] = useState("");
  const [matricules, setMatricules] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [notice, setNotice] = useState("");
  const [erreur, setErreur] = useState("");
  const [busy, setBusy] = useState(false);

  const [editUser, setEditUser] = useState(null);
  const [profilForm, setProfilForm] = useState({ nom: "", prenom: "" });
  const [profForm, setProfForm] = useState({ fullName: "", email: "", password: "", confirmation: "" });
  const [editMat, setEditMat] = useState(null);
  const [matForm, setMatForm] = useState({ numero: "", email: "" });
  const [jours, setJours] = useState(180);

  const chargerUsers = useCallback(async () => {
    try {
      setUsers(await adminApi.users());
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, []);

  const chargerMatricules = useCallback(async () => {
    try {
      setMatricules(await adminApi.matricules());
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, []);

  useEffect(() => {
    setErreur("");
    setNotice("");
    if (onglet === "comptes") chargerUsers();
    if (onglet === "matricules") chargerMatricules();
  }, [onglet, chargerUsers, chargerMatricules]);

  async function actualiser() {
    setErreur("");
    setNotice("");
    await Promise.all([chargerUsers(), chargerMatricules()]);
  }

  async function executer(action, message) {
    setErreur("");
    setNotice("");
    setBusy(true);
    try {
      const resultat = await action();
      setNotice(typeof message === "function" ? message(resultat) : message);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setBusy(false);
    }
  }

  async function changerStatut(compte, statut, message) {
    await executer(async () => {
      await adminApi.updateStatut(compte.id, statut);
      await chargerUsers();
    }, message || "Statut mis à jour.");
  }

  async function autoriserEnAttente(compte) {
    await changerStatut(compte, "ACTIF", `Compte autorisé pour ${compte.fullName}.`);
  }

  async function basculerBannissement(compte) {
    const estBanni = compte.statut === "BANNI";
    if (!window.confirm(`${estBanni ? "Débannir" : "Bannir"} le compte de ${compte.fullName} ?`)) return;
    await changerStatut(
      compte,
      estBanni ? "ACTIF" : "BANNI",
      estBanni ? "Compte débanni." : "Compte banni."
    );
  }

  function ouvrirProfil(compte) {
    const { nom, prenom } = splitFullName(compte.fullName);
    setEditUser(compte);
    setProfilForm({ nom, prenom });
  }

  async function enregistrerProfil(event) {
    event.preventDefault();
    await executer(async () => {
      const updated = await adminApi.updateProfil(editUser.id, {
        nom: profilForm.nom.trim(),
        prenom: profilForm.prenom.trim()
      });
      if (editUser.id === admin?.id) refreshUser(updated);
      setEditUser(null);
      await chargerUsers();
    }, "Profil mis à jour.");
  }

  async function supprimerCompte(compte) {
    if (!window.confirm(`Supprimer définitivement le compte de ${compte.fullName} ?`)) return;
    await executer(async () => {
      await adminApi.deleteUser(compte.id);
      await chargerUsers();
    }, "Compte supprimé.");
  }

  async function creerProf(event) {
    event.preventDefault();
    if (profForm.password.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (profForm.password !== profForm.confirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    await executer(async () => {
      await adminApi.createProf({
        fullName: profForm.fullName.trim(),
        email: profForm.email.trim().toLowerCase(),
        password: profForm.password
      });
      setProfForm({ fullName: "", email: "", password: "", confirmation: "" });
    }, "Professeur créé.");
  }

  function ouvrirMatricule(matricule) {
    setEditMat(matricule || "nouveau");
    setMatForm({
      numero: matricule?.numero || "",
      email: matricule?.email || ""
    });
  }

  async function enregistrerMatricule(event) {
    event.preventDefault();
    await executer(async () => {
      const body = {
        numero: matForm.numero.trim().toUpperCase(),
        email: matForm.email.trim().toLowerCase()
      };
      if (editMat === "nouveau") await adminApi.createMatricule(body);
      else await adminApi.updateMatricule(editMat.id, body);
      setEditMat(null);
      await chargerMatricules();
    }, "Matricule enregistré.");
  }

  async function supprimerMatricule(matricule) {
    if (matricule.utilise) return;
    if (!window.confirm(`Supprimer le matricule ${matricule.numero} ?`)) return;
    await executer(async () => {
      await adminApi.deleteMatricule(matricule.id);
      await chargerMatricules();
    }, "Matricule supprimé.");
  }

  async function desactiverInactifs() {
    if (!window.confirm(`Désactiver les comptes inactifs depuis ${jours} jours ?`)) return;
    await executer(async () => {
      const data = await adminApi.desactiverInactifs(jours);
      await chargerUsers();
      return data;
    }, (data) => data.message || "Comptes inactifs désactivés.");
  }

  const enAttente = users.filter((compte) => compte.statut === "EN_ATTENTE");
  const comptesFiltres = users
    .filter((compte) => compte.statut !== "EN_ATTENTE")
    .filter((compte) => !filtre || compte.statut === filtre);
  const matriculesFiltres = recherche
    ? matricules.filter(
        (m) =>
          m.numero.toLowerCase().includes(recherche.toLowerCase()) ||
          m.email.toLowerCase().includes(recherche.toLowerCase())
      )
    : matricules;

  return (
    <>
      <div className="entete-page">
        <div>
          <h1>Administration des comptes</h1>
          <p>Validez les inscriptions, gérez les statuts, les professeurs et les identifiants universitaires.</p>
        </div>
        <button type="button" className="btn btn-secondaire" onClick={actualiser}>
          Actualiser
        </button>
      </div>

      <Alert type="error">{erreur}</Alert>
      <Alert type="success">{notice}</Alert>

      <div className="onglets">
        {[
          ["comptes", "Comptes"],
          ["profs", "Nouveau professeur"],
          ["matricules", "Matricules"],
          ["inactifs", "Comptes inactifs"]
        ].map(([key, label]) => (
          <button
            type="button"
            key={key}
            className={onglet === key ? "actif" : undefined}
            onClick={() => setOnglet(key)}
          >
            {key === "comptes" ? (
              <span className="onglet-attente">
                {label}
                <ComptesEnAttenteBadge count={enAttente.length} />
              </span>
            ) : (
              label
            )}
          </button>
        ))}
      </div>

      {onglet === "comptes" && (
        <>
          <section className="panneau">
            <div className="barre-outils">
              <div>
                <h2>Comptes en attente</h2>
                <p className="vide">Autorisez ou supprimez les demandes d’inscription.</p>
              </div>
            </div>

            {enAttente.length === 0 ? (
              <p className="vide">Aucun compte en attente.</p>
            ) : (
              <div className="tableau">
                <table>
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Email</th>
                      <th>Rôle</th>
                      <th>Matricule</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enAttente.map((compte) => (
                      <tr key={compte.id}>
                        <td className="nom">{compte.fullName}</td>
                        <td className="email-cell">{compte.email}</td>
                        <td><RoleLabel role={compte.role} /></td>
                        <td>{compte.matricule || "-"}</td>
                        <td>
                          <div className="actions-cellule">
                            <button
                              type="button"
                              className="btn btn-principal btn-petit"
                              disabled={busy}
                              onClick={() => autoriserEnAttente(compte)}
                            >
                              Autoriser
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-petit"
                              disabled={busy}
                              onClick={() => supprimerCompte(compte)}
                            >
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panneau">
            <div className="barre-outils">
              <div className="champ compact">
                <label htmlFor="filtre-statut">Filtrer par statut</label>
                <select id="filtre-statut" value={filtre} onChange={(event) => setFiltre(event.target.value)}>
                  {FILTRES.map((value) => (
                    <option key={value} value={value}>
                      {value ? value.replace("_", " ") : "Tous les comptes"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {comptesFiltres.length === 0 ? (
              <p className="vide">Aucun compte pour ce filtre.</p>
            ) : (
              <div className="tableau">
                <table>
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Email</th>
                      <th>Rôle</th>
                      <th>Matricule</th>
                      <th>Statut</th>
                      <th>Dernière connexion</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comptesFiltres.map((compte) => (
                      <tr key={compte.id}>
                        <td className="nom">{compte.fullName}</td>
                        <td className="email-cell">{compte.email}</td>
                        <td><RoleLabel role={compte.role} /></td>
                        <td>{compte.matricule || "-"}</td>
                        <td><StatutBadge statut={compte.statut} /></td>
                        <td>{formatDate(compte.derniereConnexion)}</td>
                        <td>
                          <div className="actions-cellule">
                            <button
                              type="button"
                              className="btn btn-secondaire btn-petit btn-ban"
                              disabled={busy}
                              onClick={() => basculerBannissement(compte)}
                            >
                              {compte.statut === "BANNI" ? "Débannir" : "Bannir"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondaire btn-petit"
                              onClick={() => ouvrirProfil(compte)}
                            >
                              Modifier
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-petit"
                              disabled={busy}
                              onClick={() => supprimerCompte(compte)}
                            >
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {onglet === "profs" && (
        <section className="panneau panneau-etroit panneau-form">
          <div className="entete-panneau">
            <h2>Créer un compte professeur</h2>
            <p className="vide">Le compte est actif dès sa création.</p>
          </div>
          <form className="form-prof" onSubmit={creerProf}>
            <div className="champ">
              <label htmlFor="prof-nom">Nom complet</label>
              <input
                id="prof-nom"
                type="text"
                required
                value={profForm.fullName}
                onChange={(event) => setProfForm({ ...profForm, fullName: event.target.value })}
              />
            </div>
            <div className="champ">
              <label htmlFor="prof-email">Email</label>
              <input
                id="prof-email"
                type="email"
                required
                value={profForm.email}
                onChange={(event) => setProfForm({ ...profForm, email: event.target.value })}
              />
            </div>
            <div className="champ">
              <label htmlFor="prof-password">Mot de passe</label>
              <input
                id="prof-password"
                type="password"
                minLength={6}
                required
                value={profForm.password}
                onChange={(event) => setProfForm({ ...profForm, password: event.target.value })}
              />
            </div>
            <div className="champ">
              <label htmlFor="prof-confirmation">Confirmer le mot de passe</label>
              <input
                id="prof-confirmation"
                type="password"
                minLength={6}
                required
                value={profForm.confirmation}
                onChange={(event) => setProfForm({ ...profForm, confirmation: event.target.value })}
              />
            </div>
            <div className="actions-formulaire">
              <button type="submit" className="btn btn-principal" disabled={busy}>
                Créer le professeur
              </button>
            </div>
          </form>
        </section>
      )}

      {onglet === "matricules" && (
        <section className="panneau">
          <div className="barre-outils">
            <div className="champ compact">
              <label htmlFor="recherche-matricule">Rechercher</label>
              <input
                id="recherche-matricule"
                type="text"
                placeholder="Matricule ou email"
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
              />
            </div>
            <div className="actions-barre">
              <button type="button" className="btn btn-principal" onClick={() => ouvrirMatricule(null)}>
                Ajouter un matricule
              </button>
            </div>
          </div>

          {matriculesFiltres.length === 0 ? (
            <p className="vide">Aucun matricule trouvé.</p>
          ) : (
            <div className="tableau">
              <table>
                <thead>
                  <tr>
                    <th>Matricule</th>
                    <th>Email</th>
                    <th>Utilisé</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {matriculesFiltres.map((m) => (
                    <tr key={m.id}>
                      <td className="nom">{m.numero}</td>
                      <td className="email-cell">{m.email}</td>
                      <td>
                        <span className={m.utilise ? "etiquette" : "etiquette libre"}>
                          {m.utilise ? "Utilisé" : "Libre"}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cellule">
                          <button
                            type="button"
                            className="btn btn-secondaire btn-petit"
                            onClick={() => ouvrirMatricule(m)}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-petit"
                            disabled={m.utilise || busy}
                            onClick={() => supprimerMatricule(m)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {onglet === "inactifs" && (
        <section className="panneau panneau-etroit panneau-form">
          <div className="entete-panneau">
            <h2>Désactiver les comptes inactifs</h2>
            <p className="vide">
              Les comptes étudiants et professeurs actifs sans connexion depuis la durée indiquée passent au
              statut inactif. La valeur par défaut est de 180 jours.
            </p>
          </div>
          <form
            className="form-inactifs"
            onSubmit={(event) => {
              event.preventDefault();
              desactiverInactifs();
            }}
          >
            <div className="champ">
              <label htmlFor="jours">Durée d’inactivité en jours</label>
              <input
                id="jours"
                type="number"
                min={1}
                value={jours}
                onChange={(event) => setJours(Number(event.target.value))}
              />
            </div>
            <div className="actions-formulaire">
              <button type="submit" className="btn btn-danger" disabled={busy}>
                Désactiver les comptes inactifs
              </button>
            </div>
          </form>
        </section>
      )}

      {editUser && (
        <Modal title="Modifier le profil" onClose={() => setEditUser(null)}>
          <form onSubmit={enregistrerProfil}>
            <div className="grid-form">
              <div className="champ">
                <label htmlFor="edit-nom">Nom</label>
                <input
                  id="edit-nom"
                  required
                  value={profilForm.nom}
                  onChange={(event) => setProfilForm({ ...profilForm, nom: event.target.value })}
                />
              </div>
              <div className="champ">
                <label htmlFor="edit-prenom">Prénom</label>
                <input
                  id="edit-prenom"
                  required
                  value={profilForm.prenom}
                  onChange={(event) => setProfilForm({ ...profilForm, prenom: event.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondaire" onClick={() => setEditUser(null)}>
                Annuler
              </button>
              <button type="submit" className="btn btn-principal" disabled={busy}>
                Enregistrer
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editMat && (
        <Modal
          title={editMat === "nouveau" ? "Ajouter un matricule" : "Modifier le matricule"}
          onClose={() => setEditMat(null)}
        >
          <form onSubmit={enregistrerMatricule}>
            <div className="grid-form">
              <div className="champ">
                <label htmlFor="mat-numero">Numéro</label>
                <input
                  id="mat-numero"
                  required
                  value={matForm.numero}
                  onChange={(event) => setMatForm({ ...matForm, numero: event.target.value })}
                />
              </div>
              <div className="champ">
                <label htmlFor="mat-email">Email associé</label>
                <input
                  id="mat-email"
                  type="email"
                  required
                  value={matForm.email}
                  onChange={(event) => setMatForm({ ...matForm, email: event.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondaire" onClick={() => setEditMat(null)}>
                Annuler
              </button>
              <button type="submit" className="btn btn-principal" disabled={busy}>
                Enregistrer
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
