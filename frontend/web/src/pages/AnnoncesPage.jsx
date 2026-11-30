import React, { useCallback, useEffect, useState } from "react";
import { adminApi } from "../api/admin";
import { messageErreur } from "../api/client";
import { Alert, formatDate } from "../components/ui";

export default function AnnoncesPage() {
  const [annonces, setAnnonces] = useState([]);
  const [notice, setNotice] = useState("");
  const [erreur, setErreur] = useState("");
  const [busy, setBusy] = useState(false);

  const charger = useCallback(async () => {
    setErreur("");
    try {
      setAnnonces(await adminApi.annonces());
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  async function supprimerAnnonce(annonce) {
    if (!window.confirm(`Supprimer l’annonce « ${annonce.titre} » ?`)) return;
    setBusy(true);
    setErreur("");
    setNotice("");
    try {
      await adminApi.deleteAnnonce(annonce.id);
      setNotice("Annonce supprimée.");
      await charger();
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="entete-page">
        <div>
          <h1>Annonces</h1>
          <p>L’administrateur consulte les annonces et peut supprimer celles de n’importe quel professeur.</p>
        </div>
      </div>

      <Alert type="error">{erreur}</Alert>
      <Alert type="success">{notice}</Alert>

      <section className="panneau">
        <div className="tableau">
          <table>
            <thead>
              <tr>
                <th>Titre</th>
                <th>Contenu</th>
                <th>Auteur</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {annonces.map((annonce) => (
                <tr key={annonce.id}>
                  <td className="nom">{annonce.titre}</td>
                  <td className="contenu-extrait">{annonce.contenu}</td>
                  <td>{annonce.auteurNom}</td>
                  <td>{formatDate(annonce.dateCreation)}</td>
                  <td>
                    <div className="actions-cellule">
                      <button
                        type="button"
                        className="btn btn-danger btn-petit"
                        disabled={busy}
                        onClick={() => supprimerAnnonce(annonce)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {annonces.length === 0 && <p className="vide">Aucune annonce.</p>}
        </div>
      </section>
    </>
  );
}
