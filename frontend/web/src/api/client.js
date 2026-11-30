import axios from "axios";

const STORAGE = {
  access: "forum_admin_access",
  refresh: "forum_admin_refresh",
  user: "forum_admin_user"
};

let refreshEnCours = null;

export function getRefreshToken() {
  return localStorage.getItem(STORAGE.refresh);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE.user);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function setSession(data) {
  localStorage.setItem(STORAGE.access, data.accessToken);
  localStorage.setItem(STORAGE.refresh, data.refreshToken);
  localStorage.setItem(STORAGE.user, JSON.stringify(data.user));
}

export function updateStoredUser(user) {
  localStorage.setItem(STORAGE.user, JSON.stringify(user));
}

export function clearSession() {
  Object.values(STORAGE).forEach((key) => localStorage.removeItem(key));
}

const api = axios.create({
  baseURL: "/api",
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE.access);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const estRefresh = original?.url?.startsWith("/auth/refresh");

    if (error.response?.status === 401 && original && !original._retry && !estRefresh) {
      original._retry = true;
      try {
        if (!refreshEnCours) {
          refreshEnCours = api
            .post("/auth/refresh", { refreshToken: getRefreshToken() })
            .then(({ data }) => {
              setSession(data);
              return data;
            })
            .finally(() => {
              refreshEnCours = null;
            });
        }
        await refreshEnCours;
        return api(original);
      } catch (e) {
        clearSession();
        window.dispatchEvent(new Event("forum:unauthorized"));
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);

export function messageErreur(error, fallback = "Une erreur est survenue.") {
  return error?.response?.data?.erreur || fallback;
}

export default api;
