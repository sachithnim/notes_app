import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { clearSession } from "../../utils/auth";
import Navbar from "./Navbar";

vi.mock("../../utils/axiosInstance", () => ({ default: { post: vi.fn() } }));
vi.mock("../../utils/auth", () => ({ clearSession: vi.fn() }));

const setup = () => {
  render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route
          path="/dashboard"
          element={<Navbar userInfo={{ fullName: "Jane Doe" }} />}
        />
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
};

describe("Navbar app name", () => {
  it("takes you to the dashboard from another page", async () => {
    render(
      <MemoryRouter initialEntries={["/profile"]}>
        <Routes>
          <Route
            path="/profile"
            element={<Navbar userInfo={{ fullName: "Jane Doe" }} />}
          />
          <Route path="/dashboard" element={<p>Dashboard</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("link", { name: "Notes" }));

    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
  });
});

describe("Navbar logout", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.post).mockReset().mockResolvedValue({});
    vi.mocked(clearSession).mockReset();
  });

  it("asks the server to clear the cookie, then shows the login page", async () => {
    const user = setup();

    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(axiosInstance.post).toHaveBeenCalledWith("/logout");
    expect(clearSession).toHaveBeenCalled();
    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("still logs out locally when the server can't be reached", async () => {
    vi.mocked(axiosInstance.post).mockRejectedValue(new Error("Network Error"));
    const user = setup();

    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(clearSession).toHaveBeenCalled();
    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("shows no search box without search handlers", () => {
    setup();
    expect(
      screen.queryByPlaceholderText(/search notes/i),
    ).not.toBeInTheDocument();
  });
});
