// Set VITE_API_URL only to call an API on another origin (then set CLIENT_URL).
export const BASE_URL = import.meta.env.VITE_API_URL || "/api";
