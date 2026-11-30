import React from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";

export default function AnnonceList({ annonces, user, onEdit, onDelete }) {
  return (
    <FlatList
      data={annonces}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const canManage = user?.role === "PROF" && item.auteurId === user?.id;
        return (
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.authorName}>{item.auteurNom}</Text>
              <Text style={styles.dateText}>
                {item.dateCreation ? item.dateCreation.replace("T", " ").slice(0, 16) : ""}
              </Text>
            </View>
            <Text style={styles.title}>{item.titre}</Text>
            <Text style={styles.content}>{item.contenu}</Text>
            {canManage ? (
              <View style={styles.row}>
                <TouchableOpacity style={styles.actionButton} onPress={() => onEdit(item)}>
                  <Text style={styles.actionText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.deleteAction]} onPress={() => onDelete(item.id)}>
                  <Text style={[styles.actionText, styles.deleteActionText]}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 24, paddingTop: 4 },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    marginVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCE6F1"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 14
  },
  authorName: { fontWeight: "bold", color: "#1565C0", fontSize: 15, flexShrink: 1 },
  dateText: { color: "#64748B", fontSize: 12 },
  title: { fontWeight: "bold", fontSize: 17, marginBottom: 8, color: "#1E293B", lineHeight: 24 },
  content: { color: "#1E293B", lineHeight: 22, fontSize: 15 },
  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 14, gap: 10 },
  actionButton: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#E3F2FD"
  },
  actionText: { color: "#1565C0", fontSize: 13, fontWeight: "600" },
  deleteAction: { backgroundColor: "#E3F2FD" },
  deleteActionText: { color: "#0D47A1" }
});
