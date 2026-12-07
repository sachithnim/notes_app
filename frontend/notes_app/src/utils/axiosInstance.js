import axios from "axios";
import { BASE_URL } from "./constants";
import { clearToken, getToken } from "./auth";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Attach the JWT to every request.
axiosInstance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// An expired or invalid token on a protected request means the session is over.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = ["/login", "/create-account"].includes(
      error.config?.url,
    );
    if (error.response?.status === 401 && !isAuthRequest) {
      clearToken();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  },
);

// Pull the server's error message out of an Axios error.
export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => error.response?.data?.message || fallback;

export default axiosInstance;
