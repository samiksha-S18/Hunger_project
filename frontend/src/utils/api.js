import axios from "axios";

const defaultApiUrl =
  typeof window === "undefined"
    ? "http://localhost:5000/api"
    : `${window.location.protocol}//${window.location.hostname}:5000/api`;

export const API_URL = import.meta.env.VITE_API_URL || defaultApiUrl;
export const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("hunger_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  (!error?.response && error?.message === "Network Error"
    ? `Cannot reach backend at ${API_URL}. Make sure the backend is running.`
    : error?.message) ||
  "Something went wrong";

export default api;
