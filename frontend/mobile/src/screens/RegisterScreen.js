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
import { register } from "../api/authService";

export default function RegisterScreen({ navigation }) {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [matricule, setMatricule] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function handleRegister() {
    setErreur("");
    if (!nom.trim() || !prenom.trim() || !matricule.trim() || !email.trim() || !password) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }
    setEnCours(true);
    try {
      await register({ nom, prenom, matricule, email, password });
      navigation.navigate("Login", {
        message: "Compte créé. En attente d’autorisation de l’administrateur."
      });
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
      <Text style={styles.title}>Créer un compte</Text>
      <Text style={styles.subtitle}>L’inscription est réservée aux étudiants</Text>
      <Text style={styles.hint}>
        Utilisez un matricule existant et l’email associé enregistré par l’administrateur.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Nom"
        placeholderTextColor="#64748B"
        value={nom}
        onChangeText={setNom}
        editable={!enCours}
      />
      <TextInput
        style={styles.input}
        placeholder="Prénom"
        placeholderTextColor="#64748B"
        value={prenom}
        onChangeText={setPrenom}
        editable={!enCours}
      />
      <TextInput
        style={styles.input}
        placeholder="Matricule"
        placeholderTextColor="#64748B"
        autoCapitalize="characters"
        value={matricule}
        onChangeText={setMatricule}
        editable={!enCours}
      />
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
        placeholder="Mot de passe"
        placeholderTextColor="#64748B"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        editable={!enCours}
      />
      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      <View style={styles.buttonWrap}>
        {enCours ? (
          <ActivityIndicator color="#1565C0" />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Créer le compte</Text>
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
  hint: { fontSize: 13, textAlign: "center", color: "#1565C0", marginBottom: 10 },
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
  backLink: { color: "#1565C0", textAlign: "center", fontWeight: "600", marginTop: 8 }
});
