import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl || (import.meta.env.DEV ? 'http://127.0.0.1:5000/api' : '');
if (!API_BASE_URL && !import.meta.env.DEV) {
  console.error('VITE_API_URL is not configured. Set VITE_API_URL to your backend URL ending with /api.');
}
const MAX_COLD_START_RETRIES = 2;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 25000,
});

let inflightSlowTimers = 0;

function clearSlowTimer(config) {
  if (config?._slowTimer) {
    clearTimeout(config._slowTimer);
    config._slowTimer = null;
    inflightSlowTimers = Math.max(0, inflightSlowTimers - 1);
  }
}

function isColdStartError(error) {
  if (axios.isCancel(error)) return false;
  if (!error.response) return true; // network error / timeout during spin-up
  return [502, 503, 504].includes(error.response.status);
}

// Request interceptor: attach bearer token & start slow-request timer
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vscms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config._slowTimer = setTimeout(() => {
      inflightSlowTimers += 1;
      window.dispatchEvent(new Event('vscms_server_waking'));
    }, 2500);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: cold-start retry + 401 auto logout
apiClient.interceptors.response.use(
  (response) => {
    clearSlowTimer(response.config);
    if (inflightSlowTimers === 0) {
      window.dispatchEvent(new Event('vscms_server_ready'));
    }
    return response;
  },
  async (error) => {
    const config = error.config || {};
    clearSlowTimer(config);

    const retryCount = config._retryCount || 0;
    if (isColdStartError(error) && retryCount < MAX_COLD_START_RETRIES && config.url) {
      config._retryCount = retryCount + 1;
      window.dispatchEvent(new Event('vscms_server_waking'));
      const delayMs = 1500 * config._retryCount;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return apiClient(config);
    }

    if (inflightSlowTimers === 0) {
      window.dispatchEvent(new Event('vscms_server_ready'));
    }

    if (error.response && error.response.status === 401) {
      const isLoginRequest = config.url?.includes('/auth/login');
      if (!isLoginRequest) {
        localStorage.removeItem('vscms_token');
        localStorage.removeItem('vscms_user');
        window.dispatchEvent(new Event('vscms_auth_logout'));
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
