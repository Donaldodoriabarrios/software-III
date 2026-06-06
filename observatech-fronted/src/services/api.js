import axios from "axios";

// baseURL relativa: usa el proxy configurado en vite.config.js
const API = axios.create({
  baseURL: "/api",
});

export const getNarrativas   = () => API.get("/narrativas");
export const getUsuarios     = () => API.get("/usuarios");
export const getEvaluaciones = () => API.get("/evaluaciones");
export const loginUser       = (data) => API.post("/login", data);
export const getInstrumentos = () => API.get("/instrumentos");
export const createInstrumento = (data) => API.post("/instrumentos", data);
export const updateInstrumento = (id, data) => API.put(`/instrumentos/${id}`, data);
export const deleteInstrumento = (id) => API.delete(`/instrumentos/${id}`);
export const recomendarMetodo = (data) => API.post("/asistente/recomendar", data);
export const uploadPdf = (file) => {
  const formData = new FormData();
  formData.append("pdf", file);
  return API.post("/uploads/pdf", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const getCalificaciones = () => API.get("/calificaciones");
export const createCalificacion = (data) => API.post("/calificaciones", data);

export default API;

