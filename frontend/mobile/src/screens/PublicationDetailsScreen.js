import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import {
  getCommentaires,
  addCommentaire,
  deleteCommentaire
} from "../api/publicationService";

export default function PublicationDetailsScreen({ route }) {
  const { publication } = route.params;
  const { user } = useAuth();
  const [commentaires, setCommentaires] = useState([]);
  const [contenu, setContenu] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const charger = async () => {
    try {
      setError(null);
      const response = await getCommentaires(publication.id);
      setCommentaires(response.data);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors du chargement.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    charger();
  }, [publication.id]);

  const handleAdd = async () => {
    if (!contenu.trim()) return;
    try {
      const response = await addCommentaire(publication.id, { contenu: contenu.trim() });
      setCommentaires([...commentaires, response.data]);
      setContenu("");
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de l'ajout.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCommentaire(id);
      setCommentaires(commentaires.filter((c) => c.id !== id));
      setError(null);
    } catch (e) {
      setError(e.response?.data?.erreur || "Erreur lors de la suppression.");
    }
  };

  const canComment = user?.role === "STUDENT" || user?.role === "PROF";

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <View style={styles.topRow}>
              <Text style={styles.authorName}>{publication.auteurNom}</Text>
              <Text style={styles.dateText}>
                {publication.datePublication ? publication.datePublication.replace("T", " ").slice(0, 16) : ""}
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.title}>{publication.titre}</Text>
        <Text style={styles.content}>{publication.contenu}</Text>
      </View>
      <Text style={styles.heading}>Commentaires</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator color="#1565C0" />
      ) : (
        <FlatList
          data={commentaires}
          keyExtractor={(item) => item.id.toString()}
          style={styles.commentsList}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>Aucun commentaire.</Text>}
          renderItem={({ item }) => {
            const canDelete = item.auteurId === user?.id;
            return (
              <View style={styles.comment}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentBody}>
                    <View style={styles.topRow}>
                      <Text style={styles.commentAuthor}>{item.auteurNom}</Text>
                      <Text style={styles.dateText}>
                        {item.dateCommentaire ? item.dateCommentaire.replace("T", " ").slice(0, 16) : ""}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.commentContent}>{item.contenu}</Text>
                {canDelete ? (
                  <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
                    <Text style={styles.deleteButtonText}>Supprimer</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            );
          }}
        />
      )}
      {canComment ? (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Votre commentaire"
            placeholderTextColor="#64748B"
            value={contenu}
            onChangeText={setContenu}
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleAdd}>
            <Ionicons name="paper-plane" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingBottom: 48, backgroundColor: "#F5F9FF" },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#DCE6F1"
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  headerInfo: { flex: 1 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  authorName: { fontWeight: "bold", color: "#1565C0", fontSize: 15, flexShrink: 1 },
  dateText: { color: "#64748B", fontSize: 12 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10, color: "#1E293B", lineHeight: 28 },
  content: { color: "#1E293B", lineHeight: 22, fontSize: 15 },
  heading: { fontSize: 18, fontWeight: "bold", marginBottom: 14, color: "#1E293B" },
  error: { color: "#0D47A1", marginBottom: 10 },
  list: { paddingBottom: 12 },
  emptyText: { color: "#64748B", textAlign: "left", paddingVertical: 16 },
  comment: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#DCE6F1"
  },
  commentHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  commentBody: { flex: 1 },
  commentAuthor: { fontWeight: "bold", color: "#0D47A1", fontSize: 14, flexShrink: 1 },
  commentContent: { color: "#1E293B", lineHeight: 22, fontSize: 15, marginBottom: 2 },
  form: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  input: {
    flex: 1,
    minHeight: 46,
    borderColor: "#DCE6F1",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    color: "#1E293B"
  },
  sendButton: {
    backgroundColor: "#1565C0",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  sendButtonText: { color: "#FFFFFF", fontWeight: "600", fontSize: 15 },
  deleteButton: {
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E3F2FD",
    marginTop: 10
  },
  deleteButtonText: { color: "#0D47A1", fontSize: 13, fontWeight: "600" }
});
