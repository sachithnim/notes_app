import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import Profile from "./Profile";

vi.mock("../../utils/axiosInstance", () => ({
  default: { get: vi.fn(), patch: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));

const JANE = { _id: "1", fullName: "Jane Doe", email: "jane@example.com" };

const renderPage = () =>
  render(
    <MemoryRouter>
      <Profile />
    </MemoryRouter>,
  );

describe("Profile page", () => {
  beforeEach(() => {
    vi.mocked(axiosInstance.get)
      .mockReset()
      .mockResolvedValue({ data: { user: JANE } });
    vi.mocked(axiosInstance.patch).mockReset();
  });

  it("shows the signed-in user and every section", async () => {
    renderPage();

    expect(await screen.findByText("jane@example.com")).toBeInTheDocument();
    for (const name of ["Name", "Password", "Sessions", "Delete account"]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
  });

  it("has no search box in the navbar", async () => {
    renderPage();

    await screen.findByText("jane@example.com");
    expect(
      screen.queryByPlaceholderText(/search notes/i),
    ).not.toBeInTheDocument();
  });

  it("updates the navbar initials after a name change", async () => {
    vi.mocked(axiosInstance.patch).mockResolvedValue({
      data: { user: { ...JANE, fullName: "Mary Major" } },
    });
    const user = userEvent.setup();
    renderPage();

    const profileLink = await screen.findByRole("link", { name: "Profile" });
    expect(profileLink).toHaveTextContent("JD");

    await user.clear(screen.getByLabelText("FULL NAME"));
    await user.type(screen.getByLabelText("FULL NAME"), "Mary Major");
    await user.click(screen.getByRole("button", { name: "Save name" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Name updated.",
    );
    expect(screen.getByRole("link", { name: "Profile" })).toHaveTextContent(
      "MM",
    );
  });

  it("shows an error when the user can't be loaded", async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue({
      response: { data: { message: "Server is down" } },
    });
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server is down",
    );
  });
});
