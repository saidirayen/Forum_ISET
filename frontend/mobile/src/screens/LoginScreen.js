import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const confirmation = route?.params?.message || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function handleLogin() {
    setErreur("");
    setEnCours(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (e) {
      if (e.response?.status === 401) {
        setErreur("Email ou mot de passe incorrect.");
      } else if (e.response?.data?.erreur) {
        setErreur(e.response.data.erreur);
      } else if (!e.response) {
        setErreur("Impossible de contacter le serveur.");
      } else {
        setErreur("Une erreur est survenue.");
      }
    } finally {
      setEnCours(false);
    }
  }

  return (
    <View style={styles.container}>
      <Image source={require("../../assets/logo.png")} style={styles.logo} resizeMode="contain" />
      <Text style={styles.title}>Forum ISET</Text>
      <Text style={styles.subtitle}>Connectez-vous à votre espace</Text>
      {confirmation ? <Text style={styles.message}>{confirmation}</Text> : null}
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
          <Button title="Se connecter" color="#1565C0" onPress={handleLogin} />
        )}
      </View>
      <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")} disabled={enCours}>
        <Text style={styles.forgotLink}>Mot de passe oublié ?</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("Register")} disabled={enCours}>
        <Text style={styles.forgotLink}>Créer un compte</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingVertical: 20,
    gap: 15,
    backgroundColor: "#F5F9FF"
  },
  logo: {
    width: 112,
    height: 112,
    alignSelf: "center",
    marginBottom: 24
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#0D47A1",
    marginBottom: 4
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    color: "#64748B",
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: "#DCE6F1",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
    minHeight: 44
  },
  buttonWrap: {
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 4
  },
  erreur: { color: "#0D47A1", textAlign: "center" },
  message: { color: "#1565C0", textAlign: "center" },
  forgotLink: { color: "#1565C0", textAlign: "center", fontWeight: "600", marginTop: 4 }
});
