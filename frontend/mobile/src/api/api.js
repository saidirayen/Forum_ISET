import axios from "axios";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const api = axios.create({
  baseURL: "http://192.168.1.4:8081/api",  
  //baseURL: "http://172.16.20.77:8081/api",
  timeout: 10000
});

let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function purgerJetons() {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
  await AsyncStorage.removeItem("user");
}

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshEnCours = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const statut = error.response?.status;

    if (
      statut !== 401 ||
      !original ||
      original._retry ||
      original.url?.includes("/auth/")
    ) {
      return Promise.reject(error);
    }

    original._retry = true;
    const refreshToken = await SecureStore.getItemAsync("refreshToken");

    if (!refreshToken) {
      await purgerJetons();
      if (onUnauthorized) onUnauthorized();
      return Promise.reject(error);
    }

    try {
      refreshEnCours = refreshEnCours || api.post("/auth/refresh", { refreshToken });

      const { data } = await refreshEnCours;

      await SecureStore.setItemAsync("accessToken", data.accessToken);
      if (data.refreshToken) {
        await SecureStore.setItemAsync("refreshToken", data.refreshToken);
      }

      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    } catch (e) {
      await purgerJetons();
      if (onUnauthorized) onUnauthorized();
      return Promise.reject(e);
    } finally {
      refreshEnCours = null;
    }
  }
);
