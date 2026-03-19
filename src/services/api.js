import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api', // Revisa que este sea tu puerto correcto
});

// Interceptor: Antes de que cualquier petición salga al backend, le pegamos el Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;