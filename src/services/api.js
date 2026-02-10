import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (username, password) => {
  const formData = new FormData();
  formData.append('username', username);
  formData.append('password', password);
  return api.post('/auth/login', formData);
};

export const queryChat = (query) => {
  return api.post('/chat/query', { query });
};

export const getStats = () => {
  return api.get('/admin/stats');
};

export const listUsers = () => {
  return api.get('/admin/users');
};

export const createUser = (userData) => {
  return api.post('/admin/users', userData);
};

export default api;
