import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { messageErreur } from "../api/client";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErreur("");
    setEnCours(true);
    try {
      await login(email.trim().toLowerCase(), password);
      navigate("/admin", { replace: true });
    } catch (e) {
      setErreur(e.message || messageErreur(e, "Email ou mot de passe incorrect."));
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="page">
      <div className="carte">
        <div className="tete">
          <div className="logo">FI</div>
          <h1>Forum ISET</h1>
          <p>Espace réservé à l’administrateur</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="champ">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="admin@gmail.com"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="champ">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              placeholder="Mot de passe"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {erreur && <div className="erreur">{erreur}</div>}

          <button type="submit" disabled={enCours}>
            {enCours ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
