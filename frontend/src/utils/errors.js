// Turn an Axios error into a sentence the user can act on.
export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => error?.response?.data?.message || fallback;
