import axios from 'axios';

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const localBackend = /^https?:\/\/(localhost|127\.0\.0\.1):5000$/.test(configuredBaseUrl);

const api = axios.create({
  baseURL: import.meta.env.DEV && localBackend ? '/api' : configuredBaseUrl,
  headers: { 'Content-Type': 'application/json' }
});

export function getErrorMessage(error) {
  return error.response?.data?.message || 'Could not connect to the hotel API. Check that the backend is running.';
}

export default api;
