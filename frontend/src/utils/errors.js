export const NETWORK_ERROR =
  "Can't reach the server. Check your connection and try again.";

export const TIMEOUT_ERROR =
  "The server took too long to answer. Please try again.";

export const UNAVAILABLE_ERROR =
  "The server isn't available right now. Please try again in a minute.";

// Turn an Axios error into a sentence the user can act on.
export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  // The 10-second timeout in axiosInstance ran out.
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return TIMEOUT_ERROR;
  }
  // A request that was sent but got no response: offline, the API is down,
  // or a CORS or DNS problem. The browser hides which, on purpose.
  if (error?.request && !error.response) return NETWORK_ERROR;
  const { status, data } = error?.response ?? {};
  if (data?.message) return data.message;
  // The API always sends { message } with its errors, so a 5xx without one
  // came from the proxy in front of it (nginx's 502 page, or the Vite dev
  // server's empty 500) because the API is down or restarting.
  if (status >= 500) return UNAVAILABLE_ERROR;
  return fallback;
};
