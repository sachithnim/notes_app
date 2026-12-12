import { beforeEach, describe, expect, it, vi } from "vitest";
import axiosInstance from "./axiosInstance";
import { goToLogin } from "./navigation";
import { isLoggedIn, markLoggedIn } from "./auth";
import { BASE_URL } from "./constants";

vi.mock("./navigation", () => ({ goToLogin: vi.fn() }));

// Instead of a network request, answer every request with `status`.
const respondWith = (status) => {
  axiosInstance.defaults.adapter = (config) => {
    const response = { status, data: {}, headers: {}, config };
    if (status < 400) return Promise.resolve(response);
    const error = new Error(`Request failed with status code ${status}`);
    Object.assign(error, { config, response, isAxiosError: true });
    return Promise.reject(error);
  };
};

beforeEach(() => {
  vi.mocked(goToLogin).mockClear();
  markLoggedIn();
});

describe("axiosInstance", () => {
  it("calls the configured API with the login cookie", () => {
    // "/api" unless VITE_API_URL is set (a developer's .env may set it).
    expect(axiosInstance.defaults.baseURL).toBe(BASE_URL);
    expect(axiosInstance.defaults.withCredentials).toBe(true);
    expect(axiosInstance.defaults.timeout).toBe(10000);
  });

  it("ends the session and goes to login when a request gets a 401", async () => {
    respondWith(401);

    await expect(axiosInstance.get("/get-all-notes")).rejects.toThrow();

    expect(isLoggedIn()).toBe(false);
    expect(goToLogin).toHaveBeenCalledTimes(1);
  });

  it.each(["/login", "/create-account", "/logout"])(
    "leaves a 401 from %s to the page (wrong password, not an ended session)",
    async (url) => {
      respondWith(401);

      await expect(axiosInstance.post(url)).rejects.toThrow();

      expect(isLoggedIn()).toBe(true);
      expect(goToLogin).not.toHaveBeenCalled();
    },
  );

  it.each([400, 404, 500])("keeps the session on a %s", async (status) => {
    respondWith(status);

    await expect(axiosInstance.get("/get-all-notes")).rejects.toThrow();

    expect(isLoggedIn()).toBe(true);
    expect(goToLogin).not.toHaveBeenCalled();
  });

  it("passes successful responses through", async () => {
    respondWith(200);
    const res = await axiosInstance.get("/get-user");
    expect(res.status).toBe(200);
  });
});
