export const NETWORK_ERROR =
  "Can't reach the server. Check your connection and try again.";

export const TIMEOUT_ERROR =
  "The server took too long to answer. Please try again.";

export const UNAVAILABLE_ERROR =
  "The server isn't available right now. Please try again in a minute.";

export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
    return TIMEOUT_ERROR;
  }
  // Sent but no response: offline, API down, CORS or DNS. The browser hides which.
  if (error?.request && !error.response) return NETWORK_ERROR;
  const { status, data } = error?.response ?? {};
  if (data?.message) return data.message;
  // The API always sends { message }, so a bare 5xx came from the proxy: the API is down.
  if (status >= 500) return UNAVAILABLE_ERROR;
  return fallback;
};
