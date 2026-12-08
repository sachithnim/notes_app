import { describe, expect, it } from "vitest";
import {
  getErrorMessage,
  NETWORK_ERROR,
  TIMEOUT_ERROR,
  UNAVAILABLE_ERROR,
} from "./errors";

// Shaped like the errors Axios rejects with.
const httpError = (status, data) => ({ response: { status, data } });

describe("getErrorMessage", () => {
  it("uses the server's message", () => {
    const error = httpError(409, {
      error: true,
      message: "Email already in use",
    });
    expect(getErrorMessage(error)).toBe("Email already in use");
  });

  it("falls back to a general message", () => {
    expect(getErrorMessage(httpError(400, {}))).toBe(
      "Something went wrong. Please try again.",
    );
  });

  it("uses the caller's fallback when given", () => {
    expect(getErrorMessage(httpError(400, {}), "Could not load notes")).toBe(
      "Could not load notes",
    );
  });

  it("copes with something that is not an Axios error", () => {
    expect(getErrorMessage(undefined)).toBe(
      "Something went wrong. Please try again.",
    );
  });

  it("says the server can't be reached when there is no response", () => {
    // Axios's "Network Error": the request went out, nothing came back.
    const error = { code: "ERR_NETWORK", request: {}, response: undefined };
    expect(getErrorMessage(error, "Could not load notes")).toBe(NETWORK_ERROR);
  });

  it("says the server was too slow when the request timed out", () => {
    const error = { code: "ECONNABORTED", request: {}, response: undefined };
    expect(getErrorMessage(error)).toBe(TIMEOUT_ERROR);
  });

  it("says the server is unavailable when a proxy answers instead of the API", () => {
    // nginx sends an HTML page; the Vite dev server sends an empty body.
    expect(getErrorMessage(httpError(502, "<html>Bad Gateway</html>"))).toBe(
      UNAVAILABLE_ERROR,
    );
    expect(getErrorMessage(httpError(500, ""))).toBe(UNAVAILABLE_ERROR);
  });

  it("still shows the API's own message on a 500", () => {
    const error = httpError(500, {
      error: true,
      message: "Internal server error",
    });
    expect(getErrorMessage(error)).toBe("Internal server error");
  });
});
