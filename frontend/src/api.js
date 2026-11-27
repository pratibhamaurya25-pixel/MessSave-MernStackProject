
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://messsave-mernstackproject.onrender.com/api',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('messSaveToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
