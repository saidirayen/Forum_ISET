import api from "./client";

export const adminApi = {
  statistiques: () => api.get("/admin/statistiques").then((r) => r.data),
  users: (statut) => api.get("/admin/users", { params: statut ? { statut } : {} }).then((r) => r.data),
  createProf: (body) => api.post("/admin/profs", body).then((r) => r.data),
  updateStatut: (id, statut) => api.put(`/admin/users/${id}/statut`, { statut }).then((r) => r.data),
  updateProfil: (id, body) => api.put(`/admin/users/${id}/profil`, body).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  matricules: () => api.get("/admin/matricules").then((r) => r.data),
  createMatricule: (body) => api.post("/admin/matricules", body).then((r) => r.data),
  updateMatricule: (id, body) => api.put(`/admin/matricules/${id}`, body).then((r) => r.data),
  deleteMatricule: (id) => api.delete(`/admin/matricules/${id}`).then((r) => r.data),
  desactiverInactifs: (jours) =>
    api.post("/admin/inactifs/desactiver", null, { params: { jours } }).then((r) => r.data),
  publications: () => api.get("/publications").then((r) => r.data),
  commentaires: (publicationId) => api.get(`/publications/${publicationId}/commentaires`).then((r) => r.data),
  deletePublication: (id) => api.delete(`/publications/${id}`).then((r) => r.data),
  deleteCommentaire: (id) => api.delete(`/commentaires/${id}`).then((r) => r.data),
  annonces: () => api.get("/annonces").then((r) => r.data),
  deleteAnnonce: (id) => api.delete(`/annonces/${id}`).then((r) => r.data)
};

export async function loginAdmin(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function logoutAdmin(refreshToken) {
  if (refreshToken) {
    await api.post("/auth/logout", { refreshToken });
  }
}
