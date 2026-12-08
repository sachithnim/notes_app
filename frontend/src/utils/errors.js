export const NETWORK_ERROR =
  "Can't reach the server. Check your connection and try again.";

export const TIMEOUT_ERROR =
  "The server took too long to answer. Please try again.";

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
  return error?.response?.data?.message || fallback;
};
