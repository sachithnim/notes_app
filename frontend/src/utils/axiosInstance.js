import axios from "axios";
import { BASE_URL } from "./constants";
import { clearSession } from "./auth";
import { goToLogin } from "./navigation";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  // Only needed when VITE_API_URL is another origin; /api sends it anyway.
  withCredentials: true,
});

// A 401 means the session is over: drop the hint and go to login.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = ["/login", "/create-account", "/logout"].includes(
      error.config?.url,
    );
    if (error.response?.status === 401 && !isAuthRequest) {
      clearSession();
      goToLogin();
    }
    return Promise.reject(error);
  },
);

export { getErrorMessage } from "./errors";

export default axiosInstance;
