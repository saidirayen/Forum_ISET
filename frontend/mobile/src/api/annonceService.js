import { api } from "./api";

export const getAnnonces = () => api.get("/annonces");
export const addAnnonce = (data) => api.post("/annonces", data);
export const updateAnnonce = (id, data) => api.put(`/annonces/${id}`, data);
export const deleteAnnonce = (id) => api.delete(`/annonces/${id}`);
