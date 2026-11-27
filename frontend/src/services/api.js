import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Client-side sanitized telemetry listeners for Network Monitor
const clientListeners = new Set();
export function subscribeClientNetwork(cb) {
  clientListeners.add(cb);
  return () => clientListeners.delete(cb);
}
function emitClientNetwork(event) {
  clientListeners.forEach((cb) => cb(event));
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.metadata = {
    startTime: performance.now(),
    requestTimestamp: new Date().toISOString(),
  };
  return config;
});

api.interceptors.response.use(
  (response) => {
    const durationMs = response.config.metadata
      ? Math.round((performance.now() - response.config.metadata.startTime) * 100) / 100
      : 0;
    emitClientNetwork({
      method: (response.config.method || 'GET').toUpperCase(),
      endpoint: response.config.url,
      statusCode: response.status,
      success: true,
      requestTimestamp: response.config.metadata?.requestTimestamp,
      responseTimestamp: new Date().toISOString(),
      durationMs,
    });
    return response;
  },
  (error) => {
    const status = error.response?.status || 0;
    const durationMs = error.config?.metadata
      ? Math.round((performance.now() - error.config.metadata.startTime) * 100) / 100
      : 0;

    emitClientNetwork({
      method: (error.config?.method || 'GET').toUpperCase(),
      endpoint: error.config?.url || 'unknown',
      statusCode: status,
      success: false,
      requestTimestamp: error.config?.metadata?.requestTimestamp || new Date().toISOString(),
      responseTimestamp: new Date().toISOString(),
      durationMs,
    });

    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('securebank_token');
      localStorage.removeItem('securebank_user');
      const currentRoute = window.location.hash.replace(/^#/, '') || '/';
      if (!currentRoute.startsWith('/login')) {
        window.location.hash = '/login?expired=1';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
