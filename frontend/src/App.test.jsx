import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";
import axiosInstance from "./utils/axiosInstance";
import { clearSession, markLoggedIn } from "./utils/auth";

vi.mock("./utils/axiosInstance", () => ({
  default: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (err, fallback) => fallback,
}));

// App has its own BrowserRouter, so set the address bar first.
const renderAt = (path) => {
  window.history.pushState({}, "", path);
  render(<App />);
};

beforeEach(() => {
  vi.mocked(axiosInstance.get).mockResolvedValue({
    data: {
      user: { fullName: "Jane Doe" },
      notes: [],
      total: 0,
      hasMore: false,
    },
  });
});
afterEach(clearSession);

describe("App routes", () => {
  it("shows the login page to a logged-out user", async () => {
    renderAt("/login");
    expect(
      await screen.findByRole("heading", { name: "Login" }),
    ).toBeInTheDocument();
  });

  it("sends a logged-out user from / to the login page", async () => {
    renderAt("/");
    expect(
      await screen.findByRole("heading", { name: "Login" }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/login");
  });

  it("shows the dashboard to a logged-in user", async () => {
    markLoggedIn();
    renderAt("/dashboard");
    expect(
      await screen.findByText(/Start creating your first note!/),
    ).toBeInTheDocument();
  });

  it("shows the recovery screen when a page crashes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    markLoggedIn();
    // The dashboard expects an array of notes; a broken response crashes it.
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: { user: null, notes: "not-an-array", total: 1, hasMore: false },
    });
    renderAt("/dashboard");

    expect(
      await screen.findByRole("heading", { name: "Something went wrong" }),
    ).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("shows a 404 page for an unknown address", async () => {
    renderAt("/no-such-page");
    expect(
      await screen.findByRole("heading", { name: "404" }),
    ).toBeInTheDocument();
  });
});
