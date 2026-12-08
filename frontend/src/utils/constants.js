// "/api" on the app's own origin by default: Vite (dev), nginx (Docker) and
// Vercel (deploy) forward it to the API. Set VITE_API_URL only to call an API
// on another origin directly (it then needs CLIENT_URL set to this app).
export const BASE_URL = import.meta.env.VITE_API_URL || "/api";
