import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

export default function AdminHomeScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons name="shield-checkmark" size={54} color="#0D47A1" />
      </View>
      <Text style={styles.greeting}>Bonjour Admin</Text>
      <Text style={styles.identity}>{user?.fullName || "Administrateur"}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Espace réservé à l’administration</Text>
        <Text style={styles.text}>
          La gestion des comptes, des matricules, des publications et des annonces se fait depuis l’interface web.
        </Text>
        <Text style={styles.web}>
          Ouvre l’interface web d’administration depuis ton ordinateur.
        </Text>
      </View>

      <View style={styles.buttonWrap}>
        <Button title="Se déconnecter" color="#0D47A1" onPress={logout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 28,
    gap: 18,
    backgroundColor: "#F5F9FF"
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E3F2FD",
    marginBottom: 4
  },
  greeting: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#0D47A1"
  },
  identity: {
    fontSize: 15,
    textAlign: "center",
    color: "#64748B",
    marginTop: -10
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCE6F1",
    gap: 12
  },
  cardTitle: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  text: { fontSize: 15, lineHeight: 22, color: "#1E293B" },
  web: {
    fontSize: 14,
    lineHeight: 20,
    color: "#1565C0",
    backgroundColor: "#E3F2FD",
    padding: 12,
    borderRadius: 8
  },
  buttonWrap: { borderRadius: 10, overflow: "hidden" }
});
