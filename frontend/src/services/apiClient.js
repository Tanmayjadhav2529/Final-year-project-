import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const isMockMode = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Configured Axios HTTP Client for FastAPI backend communication
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Allows injection of authentication tokens or correlation IDs if needed
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with normalized error reporting
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorPayload = {
      message: error.response?.data?.detail || error.message || 'Network request failed',
      status: error.response?.status || 500,
      code: error.code || 'UNKNOWN_ERROR',
      isBackendDown: !error.response && error.code === 'ERR_NETWORK'
    };
    return Promise.reject(errorPayload);
  }
);

export default apiClient;
