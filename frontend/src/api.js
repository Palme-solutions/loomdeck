import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const esRutaPublica =
    config.url?.includes('auth/login') ||
    config.url?.includes('auth/register') ||
    config.url?.includes('auth/google');

  const token = localStorage.getItem('loomdeck_access');
  if (token && !esRutaPublica) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
// Auth
export const loginUsuario = (datos) => api.post('auth/login/', datos);
export const registrarUsuario = (datos) => api.post('auth/register/', datos);
export const loginGoogle = (credential) => api.post('auth/google/', { credential });
export const getMe = () => api.get('auth/me/');

// Temas y Entradas
export const getTemas = () => api.get('temas/');
export const crearTema = (datos) => api.post('temas/', datos);
export const actualizarTema = (id, datos) => api.patch(`temas/${id}/`, datos);
export const eliminarTema = (id) => api.delete(`temas/${id}/`);

export const getEntradasPorTema = (temaId) => api.get(`entradas/?tema=${temaId}`);
export const crearEntrada = (datos) => api.post('entradas/', datos);
export const actualizarEntrada = (id, datos) => api.patch(`entradas/${id}/`, datos);
export const eliminarEntrada = (id) => api.delete(`entradas/${id}/`);

export default api;