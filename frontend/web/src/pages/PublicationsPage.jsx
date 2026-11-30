import React, { useCallback, useEffect, useState } from "react";
import { adminApi } from "../api/admin";
import { messageErreur } from "../api/client";
import { Alert, formatDate } from "../components/ui";

export default function PublicationsPage() {
  const [publications, setPublications] = useState([]);
  const [commentaires, setCommentaires] = useState({});
  const [notice, setNotice] = useState("");
  const [erreur, setErreur] = useState("");
  const [busy, setBusy] = useState(false);

  const charger = useCallback(async () => {
    setErreur("");
    try {
      setPublications(await adminApi.publications());
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  async function changerCommentaires(publication) {
    setErreur("");
    if (commentaires[publication.id]) {
      setCommentaires({ ...commentaires, [publication.id]: null });
      return;
    }
    try {
      setCommentaires({ ...commentaires, [publication.id]: await adminApi.commentaires(publication.id) });
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }

  async function supprimerPublication(publication) {
    if (!window.confirm(`Supprimer la publication « ${publication.titre} » et ses commentaires ?`)) return;
    setBusy(true);
    setErreur("");
    setNotice("");
    try {
      await adminApi.deletePublication(publication.id);
      setNotice("Publication supprimée.");
      await charger();
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setBusy(false);
    }
  }

  async function supprimerCommentaire(commentaire) {
    if (!window.confirm("Supprimer ce commentaire ?")) return;
    setBusy(true);
    setErreur("");
    setNotice("");
    try {
      await adminApi.deleteCommentaire(commentaire.id);
      setNotice("Commentaire supprimé.");
      setCommentaires({
        ...commentaires,
        [commentaire.publicationId]: await adminApi.commentaires(commentaire.publicationId)
      });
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
          <h1>Modération des publications</h1>
          <p>L’administrateur peut supprimer toutes les publications et tous les commentaires.</p>
        </div>
      </div>

      <Alert type="error">{erreur}</Alert>
      <Alert type="success">{notice}</Alert>

      <div className="liste">
        {publications.map((publication) => (
          <section className="panneau" key={publication.id}>
            <div className="post-entete">
              <h2 className="post-titre">{publication.titre}</h2>
              <div className="post-actions">
                <button
                  type="button"
                  className="btn btn-secondaire btn-petit"
                  onClick={() => changerCommentaires(publication)}
                >
                  {commentaires[publication.id] ? "Masquer les commentaires" : "Commentaires"}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-petit"
                  disabled={busy}
                  onClick={() => supprimerPublication(publication)}
                >
                  Supprimer
                </button>
              </div>
            </div>

            <p className="post-meta">
              <strong>{publication.auteurNom}</strong> · {publication.auteurRole} ·{" "}
              {formatDate(publication.datePublication)} · {publication.nombreCommentaires} commentaire(s)
            </p>
            <p className="texte contenu-extrait">{publication.contenu}</p>

            {commentaires[publication.id] && (
              <div className="commentaires">
                <div className="commentaires-tete">Commentaires</div>
                <div className="tableau">
                  <table>
                    <thead>
                      <tr>
                        <th>Auteur</th>
                        <th>Commentaire</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commentaires[publication.id].map((commentaire) => (
                        <tr key={commentaire.id}>
                          <td className="nom">{commentaire.auteurNom}</td>
                          <td>{commentaire.contenu}</td>
                          <td>{formatDate(commentaire.dateCommentaire)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-danger btn-petit"
                              disabled={busy}
                              onClick={() => supprimerCommentaire(commentaire)}
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {commentaires[publication.id].length === 0 && <p className="vide">Aucun commentaire.</p>}
                </div>
              </div>
            )}
          </section>
        ))}

        {publications.length === 0 && (
          <section className="panneau">
            <p className="vide">Aucune publication.</p>
          </section>
        )}
      </div>
    </>
  );
}
