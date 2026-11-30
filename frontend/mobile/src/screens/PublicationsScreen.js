import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import {
  getPublications,
  addPublication,
  updatePublication,
  deletePublication
} from "../api/publicationService";
import PublicationList from "../components/PublicationList";
import AddPublication from "../components/AddPublication";
import EditPublication from "../components/EditPublication";

export default function PublicationsScreen({ navigation }) {
  const { user } = useAuth();
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);

  const fetchPublications = async () => {
    try {
      setError(null);
      const response = await getPublications();
      setPublications(response.data);
    } catch (e) {
      if (!e.response) setError("Impossible de contacter le serveur.");
      else setError(e.response?.data?.erreur || "Erreur lors du chargement.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublications();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPublications();
    }, [])
  );

  const handleAdd = async (titre, contenu) => {
    try {
      const response = await addPublication({ titre, contenu });
      setPublications([response.data, ...publications]);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la création.");
    }
  };

  const handleUpdate = async (id, titre, contenu) => {
    try {
      const response = await updatePublication(id, { titre, contenu });
      setPublications(publications.map((p) => (p.id === id ? response.data : p)));
      setEditing(null);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la modification.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePublication(id);
      setPublications(publications.filter((p) => p.id !== id));
      if (editing && editing.id === id) setEditing(null);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la suppression.");
    }
  };

  if (loading) return <ActivityIndicator style={styles.center} size="large" color="#1565C0" />;

  const canCreate = user?.role === "STUDENT" || user?.role === "PROF";

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Publications</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {canCreate ? (
        editing ? (
          <EditPublication
            key={editing.id}
            publication={editing}
            onSave={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <AddPublication onAdd={handleAdd} />
        )
      ) : null}
      <PublicationList
        publications={publications}
        user={user}
        onEdit={setEditing}
        onDelete={handleDelete}
        onPress={(item) => navigation.navigate("PublicationDetails", { publication: item })}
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
