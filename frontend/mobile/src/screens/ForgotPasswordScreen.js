import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity
} from "react-native";
import { motDePasseOublie } from "../api/authService";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function handleReset() {
    setErreur("");
    setMessage("");
    if (!email.trim() || !newPassword || !confirmPassword) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    setEnCours(true);
    try {
      const data = await motDePasseOublie(email.trim().toLowerCase(), newPassword);
      setMessage(data.message || "Mot de passe réinitialisé");
      setTimeout(() => navigation.goBack(), 1200);
    } catch (e) {
      if (e.response?.data?.erreur) setErreur(e.response.data.erreur);
      else if (!e.response) setErreur("Impossible de contacter le serveur.");
      else setErreur("Une erreur est survenue.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Mot de passe oublié</Text>
      <Text style={styles.subtitle}>Saisissez votre email et votre nouveau mot de passe</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#64748B"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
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
      <TextInput
        style={styles.input}
        placeholder="Confirmer le mot de passe"
        placeholderTextColor="#64748B"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        editable={!enCours}
      />
      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.buttonWrap}>
        {enCours ? (
          <ActivityIndicator color="#1565C0" />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleReset}>
            <Text style={styles.buttonText}>Réinitialiser</Text>
          </TouchableOpacity>
        )}
      </View>
      <TouchableOpacity onPress={() => navigation.goBack()} disabled={enCours}>
        <Text style={styles.backLink}>Retour à la connexion</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F5F9FF" },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingVertical: 20,
    gap: 15,
    backgroundColor: "#F5F9FF"
  },
  title: { fontSize: 28, fontWeight: "bold", textAlign: "center", color: "#0D47A1", marginBottom: 4 },
  subtitle: { fontSize: 15, textAlign: "center", color: "#64748B", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#DCE6F1",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
    minHeight: 44
  },
  buttonWrap: { borderRadius: 8, overflow: "hidden", marginTop: 4 },
  button: { backgroundColor: "#1565C0", paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#FFFFFF", fontWeight: "600", fontSize: 16 },
  erreur: { color: "#0D47A1", textAlign: "center" },
  message: { color: "#1565C0", textAlign: "center" },
  backLink: { color: "#1565C0", textAlign: "center", fontWeight: "600", marginTop: 8 }
});
