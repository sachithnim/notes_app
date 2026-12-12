import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { clearSession, isLoggedIn } from "../../utils/auth";
import Login from "./Login";

vi.mock("../../utils/axiosInstance", () => ({
  default: { post: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));

const renderLogin = () => {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
};

const fillIn = async (user, email, password) => {
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password)
    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      password,
    );
  await user.click(screen.getByRole("button", { name: "Login" }));
};

// Braces matter: a function returned from beforeEach runs as cleanup.
beforeEach(() => {
  vi.mocked(axiosInstance.post).mockReset();
});
afterEach(clearSession);

describe("Login", () => {
  it("asks for a valid email before sending anything", async () => {
    const user = renderLogin();
    // The browser accepts this (type="email"); the app also wants a dot.
    await fillIn(user, "jane@example", "secret123");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter a valid email address.",
    );
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("asks for a password", async () => {
    const user = renderLogin();
    await fillIn(user, "jane@example.com", "");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter a password.",
    );
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("logs in and goes to the dashboard", async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });
    const user = renderLogin();
    await fillIn(user, "jane@example.com", "secret123");

    expect(axiosInstance.post).toHaveBeenCalledWith("/login", {
      email: "jane@example.com",
      password: "secret123",
    });
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
    expect(isLoggedIn()).toBe(true);
  });

  it("ignores spaces around the email", async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });
    const user = renderLogin();
    await fillIn(user, " jane@example.com ", "secret123");

    expect(axiosInstance.post).toHaveBeenCalledWith("/login", {
      email: "jane@example.com",
      password: "secret123",
    });
  });

  it("shows the server's message when the login is refused", async () => {
    vi.mocked(axiosInstance.post).mockRejectedValue({
      response: { data: { message: "Invalid email or password" } },
    });
    const user = renderLogin();
    await fillIn(user, "jane@example.com", "wrong-password");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password",
    );
    expect(isLoggedIn()).toBe(false);
  });

  it("disables the button while logging in", async () => {
    let finish;
    vi.mocked(axiosInstance.post).mockReturnValue(
      new Promise((resolve) => (finish = resolve)),
    );
    const user = renderLogin();
    await fillIn(user, "jane@example.com", "secret123");

    expect(
      screen.getByRole("button", { name: "Logging in..." }),
    ).toBeDisabled();
    finish({ data: {} });
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
  });

  it("links to sign-up", () => {
    renderLogin();
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/signup");
  });
});
