import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { clearSession, isLoggedIn } from "../../utils/auth";
import SignUp from "./SignUp";

vi.mock("../../utils/axiosInstance", () => ({
  default: { post: vi.fn() },
  getErrorMessage: (err) =>
    err.response?.data?.message || "Something went wrong",
}));

const renderSignUp = () => {
  render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
};

const fillIn = async (user, { name, email, password }) => {
  if (name) await user.type(screen.getByLabelText("Name"), name);
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password)
    await user.type(
      screen.getByLabelText("Password", { exact: true }),
      password,
    );
  await user.click(screen.getByRole("button", { name: "Create Account" }));
};

const valid = {
  name: "Jane Doe",
  email: "jane@example.com",
  password: "secret123",
};

beforeEach(() => {
  vi.mocked(axiosInstance.post).mockReset();
});
afterEach(clearSession);

describe("SignUp", () => {
  it.each([
    ["a name", { ...valid, name: "" }, "Please enter your name."],
    [
      "a valid email",
      { ...valid, email: "jane@example" },
      "Please enter a valid email address.",
    ],
    [
      "a password of 6 or more characters",
      { ...valid, password: "12345" },
      "Password must be at least 6 characters.",
    ],
  ])("asks for %s before sending anything", async (label, fields, message) => {
    const user = renderSignUp();
    await fillIn(user, fields);

    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("creates the account and goes to the dashboard", async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });
    const user = renderSignUp();
    await fillIn(user, valid);

    expect(axiosInstance.post).toHaveBeenCalledWith("/create-account", {
      fullName: "Jane Doe",
      email: "jane@example.com",
      password: "secret123",
    });
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
    expect(isLoggedIn()).toBe(true);
  });

  it("ignores spaces around the name and email", async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: {} });
    const user = renderSignUp();
    await fillIn(user, {
      ...valid,
      name: "  Jane Doe ",
      email: "jane@example.com ",
    });

    expect(axiosInstance.post).toHaveBeenCalledWith("/create-account", {
      fullName: "Jane Doe",
      email: "jane@example.com",
      password: "secret123",
    });
  });

  it("does not accept a name of only spaces", async () => {
    const user = renderSignUp();
    await fillIn(user, { ...valid, name: "   " });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter your name.",
    );
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("shows the server's message, such as a taken email", async () => {
    vi.mocked(axiosInstance.post).mockRejectedValue({
      response: { data: { message: "User already exists" } },
    });
    const user = renderSignUp();
    await fillIn(user, valid);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "User already exists",
    );
    expect(isLoggedIn()).toBe(false);
  });

  it("shows that it is working and blocks a second click", async () => {
    vi.mocked(axiosInstance.post).mockReturnValue(new Promise(() => {}));
    const user = renderSignUp();
    await fillIn(user, valid);

    expect(
      screen.getByRole("button", { name: "Creating account..." }),
    ).toBeDisabled();
  });

  it("links to the login page", () => {
    renderSignUp();
    expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
