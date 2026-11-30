import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { api, purgerJetons } from "./api";

export async function login(email, password) {
  const { data } = await api.post("/auth/login", { email, password });

  await SecureStore.setItemAsync("accessToken", data.accessToken);
  await SecureStore.setItemAsync("refreshToken", data.refreshToken);
  await AsyncStorage.setItem("user", JSON.stringify(data.user));

  return data.user;
}

export async function register({ nom, prenom, matricule, email, password }) {
  const { data } = await api.post("/auth/register", {
    nom: nom.trim(),
    prenom: prenom.trim(),
    matricule: matricule.trim().toUpperCase(),
    email: email.trim().toLowerCase(),
    password
  });
  return data;
}

export async function fetchMe() {
  const token = await SecureStore.getItemAsync("accessToken");
  if (!token) return null;

  const { data } = await api.get("/me");
  await AsyncStorage.setItem("user", JSON.stringify(data.user));
  return data.user;
}

export const restaurerSession = fetchMe;

export async function logout() {
  const refreshToken = await SecureStore.getItemAsync("refreshToken");

  try {
    if (refreshToken) {
      await api.post("/auth/logout", { refreshToken });
    }
  } catch (e) {
  } finally {
    await purgerJetons();
  }
}

export async function changerMotDePasse(oldPassword, newPassword) {
  const { data } = await api.put("/auth/password", { oldPassword, newPassword });
  return data;
}

export async function motDePasseOublie(email, newPassword) {
  const { data } = await api.post("/auth/forgot-password", { email, newPassword });
  return data;
}
