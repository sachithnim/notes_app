import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { clearSession } from "../../utils/auth";
import LogoutEverywhere from "./LogoutEverywhere";

vi.mock("../../utils/axiosInstance", () => ({
  default: { post: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));
vi.mock("../../utils/auth", () => ({ clearSession: vi.fn() }));

const setup = () => {
  render(
    <MemoryRouter initialEntries={["/profile"]}>
      <Routes>
        <Route path="/profile" element={<LogoutEverywhere />} />
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
};

const button = () =>
  screen.getByRole("button", { name: "Log out on all devices" });

describe("LogoutEverywhere", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.post).mockReset().mockResolvedValue({});
    vi.mocked(clearSession).mockReset();
  });

  it("ends every session and goes to the login page", async () => {
    const user = setup();

    await user.click(button());

    expect(axiosInstance.post).toHaveBeenCalledWith("/logout-all");
    expect(clearSession).toHaveBeenCalled();
    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("stays and shows the error when it fails", async () => {
    vi.mocked(axiosInstance.post).mockRejectedValue({
      response: { data: { message: "Server is down" } },
    });
    const user = setup();

    await user.click(button());

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server is down",
    );
    expect(clearSession).not.toHaveBeenCalled();
    expect(button()).toBeEnabled();
  });
});
