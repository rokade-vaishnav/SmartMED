import axios from 'axios';

const isLocalhost =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

const api = axios.create({
  baseURL: isLocalhost
    ? 'http://localhost:5000/api'
    : 'https://cuddly-aliens-press.loca.lt',
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('smartmed_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('smartmed_token');
      localStorage.removeItem('smartmed_user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;