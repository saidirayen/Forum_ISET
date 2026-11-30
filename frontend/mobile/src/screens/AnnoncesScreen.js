import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";
import {
  getAnnonces,
  addAnnonce,
  updateAnnonce,
  deleteAnnonce
} from "../api/annonceService";
import AnnonceList from "../components/AnnonceList";
import AddAnnonce from "../components/AddAnnonce";
import EditAnnonce from "../components/EditAnnonce";

export default function AnnoncesScreen() {
  const { user } = useAuth();
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);

  const charger = async () => {
    try {
      setError(null);
      const response = await getAnnonces();
      setAnnonces(response.data);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors du chargement.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const handleAdd = async (titre, contenu) => {
    try {
      const response = await addAnnonce({ titre, contenu });
      setAnnonces([response.data, ...annonces]);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la création.");
    }
  };

  const handleUpdate = async (id, titre, contenu) => {
    try {
      const response = await updateAnnonce(id, { titre, contenu });
      setAnnonces(annonces.map((a) => (a.id === id ? response.data : a)));
      setEditing(null);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la modification.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAnnonce(id);
      setAnnonces(annonces.filter((a) => a.id !== id));
      if (editing && editing.id === id) setEditing(null);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la suppression.");
    }
  };

  if (loading) return <ActivityIndicator style={styles.center} size="large" color="#1565C0" />;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Annonces</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {user?.role === "PROF" ? (
        editing ? (
          <EditAnnonce
            key={editing.id}
            annonce={editing}
            onSave={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <AddAnnonce onAdd={handleAdd} />
        )
      ) : null}
      <AnnonceList
        annonces={annonces}
        user={user}
        onEdit={setEditing}
        onDelete={handleDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20, paddingHorizontal: 20, backgroundColor: "#F5F9FF" },
  heading: { fontSize: 24, fontWeight: "bold", marginBottom: 15, color: "#1E293B" },
  error: { color: "#0D47A1", marginBottom: 10 },
  center: { flex: 1, justifyContent: "center", backgroundColor: "#F5F9FF" }
});
