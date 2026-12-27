import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

const esRutaAuthPublica = (url = '') =>
  url.includes('auth/login') ||
  url.includes('auth/register') ||
  url.includes('auth/google') ||
  url.includes('auth/refresh') ||
  url.includes('public/temas/');

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('loomdeck_access');
  if (token && !esRutaAuthPublica(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let renovandoPromise = null;

const limpiarSesionYRedirigir = () => {
  localStorage.removeItem('loomdeck_access');
  localStorage.removeItem('loomdeck_refresh');
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si no es un 401, es ruta pública o ya reintentamos esta petición, rechazamos normal
    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      esRutaAuthPublica(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem('loomdeck_refresh');
    if (!refreshToken) {
      limpiarSesionYRedirigir();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Si ya hay un refresh en curso, reutilizamos la misma promesa
      if (!renovandoPromise) {
        renovandoPromise = axios
          .post(`${API_URL.replace(/\/$/, '')}/auth/refresh/`, {
            refresh: refreshToken,
          })
          .then((res) => {
            const { access, refresh } = res.data;
            if (access) localStorage.setItem('loomdeck_access', access);
            if (refresh) localStorage.setItem('loomdeck_refresh', refresh);
            return access;
          })
          .finally(() => {
            renovandoPromise = null;
          });
      }

      const nuevoAccess = await renovandoPromise;
      originalRequest.headers.Authorization = `Bearer ${nuevoAccess}`;
      return api(originalRequest);
    } catch (refreshError) {
      limpiarSesionYRedirigir();
      return Promise.reject(refreshError);
    }
  }
);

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
export const getTemaPublico = (slug) => api.get(`public/temas/${slug}/`);


export const getEntradasPorTema = (temaId) => api.get(`entradas/?tema=${temaId}`);
export const crearEntrada = (datos) => api.post('entradas/', datos);
export const actualizarEntrada = (id, datos) => api.patch(`entradas/${id}/`, datos);
export const eliminarEntrada = (id) => api.delete(`entradas/${id}/`);

export default api;