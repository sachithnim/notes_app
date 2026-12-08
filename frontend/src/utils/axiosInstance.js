import axios from "axios";
import { BASE_URL } from "./constants";
import { clearSession } from "./auth";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  // Send the httpOnly login cookie with every request. Needed only when
  // VITE_API_URL points at another origin; same-origin /api sends it anyway.
  withCredentials: true,
});

// A 401 on a protected request means the session is over (expired, logged
// out on another device, password changed): drop the hint and go to login.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = ["/login", "/create-account", "/logout"].includes(
      error.config?.url,
    );
    if (error.response?.status === 401 && !isAuthRequest) {
      clearSession();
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
