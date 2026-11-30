import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ActivityIndicator,
  ScrollView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { changerMotDePasse } from "../api/authService";

export default function ProfilScreen() {
  const { user, logout } = useAuth();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function handleChangePassword() {
    setMessage("");
    setErreur("");
    setEnCours(true);
    try {
      const data = await changerMotDePasse(oldPassword, newPassword);
      setMessage(data.message || "Mot de passe modifié");
      setOldPassword("");
      setNewPassword("");
    } catch (e) {
      setErreur(e.response?.data?.erreur || "Impossible de changer le mot de passe.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={52} color="#1565C0" />
        </View>
        <Text style={styles.name}>{user?.fullName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Informations</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Nom</Text>
          <Text style={styles.infoValue}>{user?.fullName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoRowLast]}>
          <Text style={styles.infoLabel}>Matricule</Text>
          <Text style={styles.infoValue}>{user?.matricule || "-"}</Text>
        </View>
      </View>

      <View style={[styles.card, styles.formCard]}>
        <Text style={styles.section}>Changer le mot de passe</Text>
        <TextInput
          style={styles.input}
          placeholder="Ancien mot de passe"
          placeholderTextColor="#64748B"
          secureTextEntry
          value={oldPassword}
          onChangeText={setOldPassword}
          editable={!enCours}
        />
        <TextInput
          style={styles.input}
          placeholder="Nouveau mot de passe"
          placeholderTextColor="#64748B"
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
          editable={!enCours}
        />
        {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <View style={styles.buttonWrap}>
          {enCours ? <ActivityIndicator color="#1565C0" /> : <Button title="Changer le mot de passe" color="#1565C0" onPress={handleChangePassword} />}
        </View>
      </View>

      <View style={styles.buttonWrap}>
        <Button title="Se déconnecter" color="#0D47A1" onPress={logout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 44, gap: 20, backgroundColor: "#F5F9FF", flexGrow: 1 },
  profileHeader: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 28,
    borderRadius: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#DCE6F1"
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14
  },
  name: { fontSize: 22, fontWeight: "bold", color: "#1E293B" },
  email: { fontSize: 14, color: "#64748B", marginTop: 6 },
  section: { fontSize: 18, fontWeight: "bold", marginBottom: 16, color: "#1E293B" },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCE6F1"
  },
  formCard: { gap: 14 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#DCE6F1"
  },
  infoRowLast: { borderBottomWidth: 0, paddingBottom: 0 },
  infoLabel: { fontSize: 14, color: "#64748B" },
  infoValue: { fontSize: 14, color: "#1E293B", fontWeight: "500", flexShrink: 1, textAlign: "right" },
  input: {
    borderWidth: 1,
    borderColor: "#DCE6F1",
    borderRadius: 10,
    padding: 14,
    backgroundColor: "#FFFFFF",
    minHeight: 48,
    color: "#1E293B"
  },
  buttonWrap: { borderRadius: 10, overflow: "hidden", marginTop: 4 },
  erreur: { color: "#0D47A1" },
  message: { color: "#1565C0" }
});
