import { api } from "./api";

export const getPublications = () => api.get("/publications");
export const addPublication = (data) => api.post("/publications", data);
export const updatePublication = (id, data) => api.put(`/publications/${id}`, data);
export const deletePublication = (id) => api.delete(`/publications/${id}`);
export const getCommentaires = (id) => api.get(`/publications/${id}/commentaires`);
export const addCommentaire = (id, data) => api.post(`/publications/${id}/commentaires`, data);
export const deleteCommentaire = (id) => api.delete(`/commentaires/${id}`);
